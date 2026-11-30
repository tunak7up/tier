import json
import os
import signal
import socket
import subprocess
import sys
import time
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from urllib.parse import urlencode, urlsplit


def load_env_file():
    values = {}
    env_path = Path(__file__).with_name(".env")
    if not env_path.exists():
        return values

    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]
        values[key.strip()] = value
    return values


ENV = load_env_file()
BASE_URL = os.getenv("API_BASE_URL", "http://localhost:5241").rstrip("/")
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", ENV.get("ADMIN_USERNAME", ""))
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", ENV.get("ADMIN_PASSWORD", ""))
STARTUP_TIMEOUT_SECONDS = 120


def api_address():
    parsed_url = urlsplit(BASE_URL)
    if parsed_url.scheme not in ("http", "https") or not parsed_url.hostname:
        raise ValueError(f"Invalid API_BASE_URL: {BASE_URL}")
    default_port = 443 if parsed_url.scheme == "https" else 80
    return parsed_url.hostname, parsed_url.port or default_port


def api_is_listening():
    host, port = api_address()
    try:
        with socket.create_connection((host, port), timeout=1):
            return True
    except OSError:
        return False


def start_api_if_needed():
    if api_is_listening():
        print(f"Using API already running at {BASE_URL}")
        return None

    print("Starting API with dotnet run --launch-profile http...")
    process = subprocess.Popen(
        ["dotnet", "run", "--launch-profile", "http"],
        cwd=Path(__file__).resolve().parent,
        start_new_session=(os.name == "posix"),
    )

    deadline = time.monotonic() + STARTUP_TIMEOUT_SECONDS
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise RuntimeError(
                f"API process exited with code {process.returncode} before "
                f"{BASE_URL} became available."
            )
        if api_is_listening():
            print(f"API is ready at {BASE_URL}")
            return process
        time.sleep(0.5)

    stop_api(process)
    raise TimeoutError(f"API did not start at {BASE_URL} within 120 seconds.")


def stop_api(process):
    if process.poll() is not None:
        return
    if os.name == "posix":
        os.killpg(process.pid, signal.SIGTERM)
    else:
        process.terminate()
    try:
        process.wait(timeout=10)
    except subprocess.TimeoutExpired:
        if os.name == "posix":
            os.killpg(process.pid, signal.SIGKILL)
        else:
            process.kill()
        process.wait()


def send_request(method, path, body=None):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"

    request = Request(f"{BASE_URL}{path}", data=data, headers=headers, method=method)
    try:
        with urlopen(request, timeout=10) as response:
            return response.status, response.read()
    except HTTPError as error:
        return error.code, error.read()


class ApiSmokeTests(unittest.TestCase):
    def assert_json_object(self, body, message):
        try:
            result = json.loads(body)
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.fail(message)
        self.assertIsInstance(result, dict, message)
        return result

    def assert_json_array(self, path):
        status, body = send_request("GET", path)
        self.assertEqual(status, 200, f"GET {path} expected HTTP 200, got {status}")
        try:
            result = json.loads(body)
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.fail(f"GET {path} did not return valid JSON")
        self.assertIsInstance(result, list, f"GET {path} should return a JSON array")
        return result

    def test_01_get_characters(self):
        characters = self.assert_json_array("/api/character")
        for character in characters:
            with self.subTest(character=character):
                self.assertIsInstance(character, dict)
                self.assertIn("id", character)
                self.assertIsInstance(character.get("name"), str)

    def test_02_get_characters_with_tier_ratings(self):
        characters = self.assert_json_array("/api/character?tierRating=true")
        for character in characters:
            with self.subTest(character=character):
                self.assertIn("id", character)
                self.assertIn("name", character)

    def test_03_missing_character_returns_404(self):
        status, _ = send_request("GET", "/api/character/0")
        self.assertEqual(status, 404)

    def test_04_get_skills(self):
        skills = self.assert_json_array("/api/skill")
        for skill in skills:
            with self.subTest(skill=skill):
                self.assertIn("id", skill)
                self.assertIn("characterId", skill)
                self.assertIn("slot", skill)

    def test_05_get_tier_lists(self):
        tier_lists = self.assert_json_array("/api/tierlist")
        for tier_list in tier_lists:
            with self.subTest(tier_list=tier_list):
                self.assertIn("id", tier_list)
                self.assertIsInstance(tier_list.get("name"), str)

    def test_06_get_tier_ratings(self):
        ratings = self.assert_json_array("/api/tierrating")
        for rating in ratings:
            with self.subTest(rating=rating):
                self.assertIn("characterId", rating)
                self.assertIn("tierListId", rating)
                self.assertIn("tier", rating)

    def test_07_get_tier_rating_logs(self):
        logs = self.assert_json_array("/api/tierrating/logs")
        for log in logs:
            with self.subTest(log=log):
                self.assertIn("characterId", log)
                self.assertIn("tierListId", log)

    def test_08_get_character_by_existing_id(self):
        characters = self.assert_json_array("/api/character")
        if not characters:
            self.skipTest("No character data available")
        character_id = characters[0]["id"]
        status, body = send_request("GET", f"/api/character/{character_id}")
        self.assertEqual(status, 200)
        character = self.assert_json_object(body, "Expected character details as a JSON object")
        self.assertEqual(character.get("id"), character_id)

    def test_09_character_id_filter_returns_only_matching_character(self):
        characters = self.assert_json_array("/api/character")
        if not characters:
            self.skipTest("No character data available")
        character_id = characters[0]["id"]
        filtered = self.assert_json_array(f"/api/character?characterId={character_id}")
        self.assertTrue(filtered, "Expected at least the selected character")
        self.assertTrue(all(item.get("id") == character_id for item in filtered))

    def test_10_skill_character_id_filter(self):
        characters = self.assert_json_array("/api/character")
        if not characters:
            self.skipTest("No character data available")
        character_id = characters[0]["id"]
        skills = self.assert_json_array(f"/api/skill?characterId={character_id}")
        self.assertTrue(all(skill.get("characterId") == character_id for skill in skills))

    def test_11_skill_character_name_filter(self):
        characters = self.assert_json_array("/api/character")
        if not characters:
            self.skipTest("No character data available")
        character_name = characters[0].get("name")
        if not character_name:
            self.skipTest("Selected character has no name")
        query = urlencode({"characterName": character_name})
        skills = self.assert_json_array(f"/api/skill?{query}")
        self.assertTrue(all(skill.get("characterName") == character_name for skill in skills))

    def test_12_get_tier_list_by_existing_id(self):
        tier_lists = self.assert_json_array("/api/tierlist")
        if not tier_lists:
            self.skipTest("No tier list data available")
        tier_list_id = tier_lists[0]["id"]
        status, body = send_request("GET", f"/api/tierlist/{tier_list_id}")
        self.assertEqual(status, 200)
        tier_list = self.assert_json_object(body, "Expected tier list details as a JSON object")
        self.assertEqual(tier_list.get("id"), tier_list_id)

    def test_13_missing_tier_list_returns_404(self):
        status, _ = send_request("GET", "/api/tierlist/0")
        self.assertEqual(status, 404)

    def test_14_tier_rating_character_filter(self):
        ratings = self.assert_json_array("/api/tierrating")
        if not ratings:
            self.skipTest("No tier rating data available")
        character_id = ratings[0]["characterId"]
        filtered = self.assert_json_array(f"/api/tierrating?characterId={character_id}")
        self.assertTrue(filtered, "Expected at least the selected tier rating")
        self.assertTrue(all(item.get("characterId") == character_id for item in filtered))

    def test_15_tier_rating_tier_list_filter(self):
        ratings = self.assert_json_array("/api/tierrating")
        if not ratings:
            self.skipTest("No tier rating data available")
        tier_list_id = ratings[0]["tierListId"]
        filtered = self.assert_json_array(f"/api/tierrating?tierListId={tier_list_id}")
        self.assertTrue(filtered, "Expected at least the selected tier rating")
        self.assertTrue(all(item.get("tierListId") == tier_list_id for item in filtered))

    def test_16_invalid_login_returns_401(self):
        status, _ = send_request(
            "POST",
            "/api/account/login",
            {"userName": "account-that-does-not-exist", "password": "invalid-password"},
        )
        self.assertEqual(status, 401)

    def test_17_login_missing_required_fields_returns_400(self):
        status, _ = send_request("POST", "/api/account/login", {})
        self.assertEqual(status, 400)

    def test_18_register_missing_required_fields_returns_400(self):
        status, _ = send_request("POST", "/api/account/register", {})
        self.assertEqual(status, 400)

    def test_19_admin_login_returns_token(self):
        self.assertTrue(ADMIN_USERNAME, "Set ADMIN_USERNAME in be/.env")
        self.assertTrue(ADMIN_PASSWORD, "Set ADMIN_PASSWORD in be/.env")
        status, body = send_request(
            "POST",
            "/api/account/login",
            {"userName": ADMIN_USERNAME, "password": ADMIN_PASSWORD},
        )
        self.assertEqual(status, 200, f"Admin login expected HTTP 200, got {status}")
        result = self.assert_json_object(body, "Admin login did not return a JSON object")
        self.assertTrue(
            isinstance(result.get("token"), str) and result["token"],
            "Admin login should return a non-empty token",
        )

    def test_20_wrong_admin_password_returns_401(self):
        self.assertTrue(ADMIN_USERNAME, "Set ADMIN_USERNAME in be/.env")
        status, _ = send_request(
            "POST",
            "/api/account/login",
            {"userName": ADMIN_USERNAME, "password": "definitely-wrong-password"},
        )
        self.assertEqual(status, 401)

    def test_21_change_password_without_token_returns_401(self):
        status, _ = send_request(
            "PATCH",
            "/api/account/changepassword",
            {"oldPassword": "irrelevant", "newPassword": "irrelevant"},
        )
        self.assertEqual(status, 401)

    def test_22_admin_endpoint_without_token_returns_401(self):
        status, _ = send_request("POST", "/api/character", {})
        self.assertEqual(status, 401)

    def test_23_tier_list_create_without_token_returns_401(self):
        status, _ = send_request("POST", "/api/tierlist", {})
        self.assertEqual(status, 401)

    def test_24_character_update_without_token_returns_401(self):
        status, _ = send_request("PATCH", "/api/character/0", {})
        self.assertEqual(status, 401)

    def test_25_character_delete_without_token_returns_401(self):
        status, _ = send_request("DELETE", "/api/character/0")
        self.assertEqual(status, 401)

    def test_26_add_skill_without_token_returns_401(self):
        status, _ = send_request("POST", "/api/character/0/skill", {})
        self.assertEqual(status, 401)

    def test_27_create_tier_rating_without_token_returns_401(self):
        status, _ = send_request("POST", "/api/tierlist/0/character/0", {})
        self.assertEqual(status, 401)

    def test_28_delete_tier_rating_log_without_token_returns_401(self):
        status, _ = send_request("DELETE", "/api/tierrating/logs/0")
        self.assertEqual(status, 401)

    def test_29_delete_tier_rating_logs_batch_without_token_returns_401(self):
        status, _ = send_request("DELETE", "/api/tierrating/logs", [1])
        self.assertEqual(status, 401)


if __name__ == "__main__":
    api_process = None
    try:
        api_process = start_api_if_needed()
        suite = unittest.defaultTestLoader.loadTestsFromTestCase(ApiSmokeTests)
        result = unittest.TextTestRunner(verbosity=2).run(suite)
        sys.exit(0 if result.wasSuccessful() else 1)
    except (OSError, RuntimeError, TimeoutError, ValueError) as error:
        print(f"Could not run API tests: {error}", file=sys.stderr)
        sys.exit(1)
    finally:
        if api_process is not None:
            stop_api(api_process)
