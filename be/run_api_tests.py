import json
import os
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen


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
    def assert_json_array(self, path):
        status, body = send_request("GET", path)
        self.assertEqual(status, 200, f"GET {path} expected HTTP 200, got {status}")
        try:
            result = json.loads(body)
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.fail(f"GET {path} did not return valid JSON")
        self.assertIsInstance(result, list, f"GET {path} should return a JSON array")

    def test_01_get_characters(self):
        self.assert_json_array("/api/character")

    def test_02_get_characters_with_tier_ratings(self):
        self.assert_json_array("/api/character?tierRating=true")

    def test_03_missing_character_returns_404(self):
        status, _ = send_request("GET", "/api/character/0")
        self.assertEqual(status, 404)

    def test_04_get_skills(self):
        self.assert_json_array("/api/skill")

    def test_05_get_tier_lists(self):
        self.assert_json_array("/api/tierlist")

    def test_06_get_tier_ratings(self):
        self.assert_json_array("/api/tierrating")

    def test_07_get_tier_rating_logs(self):
        self.assert_json_array("/api/tierrating/logs")

    def test_08_invalid_login_returns_401(self):
        status, _ = send_request(
            "POST",
            "/api/account/login",
            {"userName": "account-that-does-not-exist", "password": "invalid-password"},
        )
        self.assertEqual(status, 401)

    def test_09_admin_login_returns_token(self):
        self.assertTrue(ADMIN_USERNAME, "Set ADMIN_USERNAME in be/.env")
        self.assertTrue(ADMIN_PASSWORD, "Set ADMIN_PASSWORD in be/.env")
        status, body = send_request(
            "POST",
            "/api/account/login",
            {"userName": ADMIN_USERNAME, "password": ADMIN_PASSWORD},
        )
        self.assertEqual(status, 200, f"Admin login expected HTTP 200, got {status}")
        try:
            result = json.loads(body)
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.fail("Admin login did not return valid JSON")
        self.assertTrue(
            isinstance(result.get("token"), str) and result["token"],
            "Admin login should return a non-empty token",
        )

    def test_10_admin_endpoint_without_token_returns_401(self):
        status, _ = send_request("POST", "/api/character", {})
        self.assertEqual(status, 401)


if __name__ == "__main__":
    unittest.main(verbosity=2)
