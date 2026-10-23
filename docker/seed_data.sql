-- Clear existing data if any
TRUNCATE TABLE "TierRatingLogs", "TierRatings", "Skills", "Characters", "TierLists" RESTART IDENTITY CASCADE;

-- 1. Insert Tier Lists
INSERT INTO "TierLists" ("Name", "Description") VALUES
('General PvE', 'Overall campaign, story progression and general dungeon effectiveness'),
('PvP Arena', 'High-rank competitive 4v4 offense, defense and counter-pick potential'),
('Raid & World Boss', 'Single-target continuous DPS, debuff uptime and team survival efficiency');

-- 2. Insert Characters
INSERT INTO "Characters" (
    "Name", "Rarity", "Element", "Class", "ImageUrl", "FullImageUrl",
    "recommendStats_Attack", "recommendStats_Health", "recommendStats_Defense",
    "recommendStats_Speed", "recommendStats_CritChance", "recommendStats_CritDamage",
    "recommendStats_Effectiveness", "recommendStats_EffectResistance"
) VALUES
('Astraea', 5, 3, 5, '', '', '4200+', '12000', '1100', '215', '85%', '280%', '65%', '0%'),      -- Light Caster
('Ignis', 5, 0, 1, '', '', '3800+', '15500', '1350', '190', '100%', '250%', '30%', '0%'),       -- Flame Warrior
('Sylvia', 5, 2, 4, '', '', '4500+', '10500', '950', '240', '100%', '310%', '0%', '0%'),        -- Nature Sniper
('Leviathan', 5, 1, 0, '', '', '1800', '26000+', '2100+', '175', '15%', '150%', '85%', '100%'), -- Water Defender
('Nyx', 5, 4, 3, '', '', '3600+', '14000', '1200', '265+', '90%', '240%', '50%', '0%'),         -- Dark Vanguard
('Celeste', 5, 3, 2, '', '', '1500', '22000+', '1800+', '220', '15%', '150%', '0%', '150%+'),    -- Light Medic
('Boreas', 4, 1, 5, '', '', '3400', '11500', '1050', '205', '75%', '240%', '75%', '20%'),       -- Water Caster
('Kaelen', 4, 2, 1, '', '', '3200', '16000', '1400', '180', '80%', '220%', '40%', '30%'),       -- Nature Warrior
('Seraphina', 4, 0, 4, '', '', '3700', '11000', '980', '210', '85%', '260%', '20%', '0%'),      -- Flame Sniper
('Vesper', 4, 4, 0, '', '', '1600', '23000', '1950', '165', '20%', '150%', '60%', '110%'),      -- Dark Defender
('Rhea', 3, 2, 2, '', '', '1400', '18000', '1600', '195', '15%', '150%', '30%', '100%'),        -- Nature Medic
('Zephyr', 3, 0, 3, '', '', '2900', '13000', '1100', '230', '70%', '200%', '45%', '0%'),        -- Flame Vanguard
('Nemesis', 5, 4, 5, '', '', '4300+', '11500', '1000', '250', '95%', '290%', '90%', '0%');      -- Dark Caster (Unranked in PvE)

-- 3. Insert Tier Ratings for General PvE (TierListId = 1)
-- Tier: 0=S, 1=A, 2=B, 3=C, 4=D
INSERT INTO "TierRatings" ("CharacterId", "TierListId", "Tier", "UpdatedAt") VALUES
(1, 1, 0, NOW() - INTERVAL '1 day'),   -- Astraea -> S
(2, 1, 0, NOW() - INTERVAL '2 days'),  -- Ignis -> S
(3, 1, 1, NOW() - INTERVAL '3 days'),  -- Sylvia -> A
(4, 1, 1, NOW() - INTERVAL '4 days'),  -- Leviathan -> A
(6, 1, 1, NOW() - INTERVAL '2 days'),  -- Celeste -> A
(5, 1, 2, NOW() - INTERVAL '5 days'),  -- Nyx -> B
(7, 1, 2, NOW() - INTERVAL '6 days'),  -- Boreas -> B
(8, 1, 2, NOW() - INTERVAL '7 days'),  -- Kaelen -> B
(9, 1, 3, NOW() - INTERVAL '8 days'),  -- Seraphina -> C
(10, 1, 3, NOW() - INTERVAL '9 days'), -- Vesper -> C
(11, 1, 4, NOW() - INTERVAL '10 days'),-- Rhea -> D
(12, 1, 4, NOW() - INTERVAL '11 days');-- Zephyr -> D
-- Note: Character 13 (Nemesis) is deliberately not rated in PvE to test the "Unranked" row!

-- 4. Insert Tier Ratings for PvP Arena (TierListId = 2)
INSERT INTO "TierRatings" ("CharacterId", "TierListId", "Tier", "UpdatedAt") VALUES
(5, 2, 0, NOW() - INTERVAL '1 day'),   -- Nyx -> S
(13, 2, 0, NOW() - INTERVAL '1 day'),  -- Nemesis -> S
(1, 2, 0, NOW() - INTERVAL '2 days'),  -- Astraea -> S
(3, 2, 1, NOW() - INTERVAL '3 days'),  -- Sylvia -> A
(2, 2, 1, NOW() - INTERVAL '4 days'),  -- Ignis -> A
(4, 2, 2, NOW() - INTERVAL '5 days'),  -- Leviathan -> B
(10, 2, 2, NOW() - INTERVAL '6 days'), -- Vesper -> B
(6, 2, 3, NOW() - INTERVAL '7 days'),  -- Celeste -> C
(7, 2, 3, NOW() - INTERVAL '8 days'),  -- Boreas -> C
(12, 2, 4, NOW() - INTERVAL '9 days'); -- Zephyr -> D

-- 5. Insert Tier Ratings for Raid & World Boss (TierListId = 3)
INSERT INTO "TierRatings" ("CharacterId", "TierListId", "Tier", "UpdatedAt") VALUES
(3, 3, 0, NOW() - INTERVAL '1 day'),   -- Sylvia -> S
(2, 3, 0, NOW() - INTERVAL '2 days'),  -- Ignis -> S
(6, 3, 0, NOW() - INTERVAL '3 days'),  -- Celeste -> S
(1, 3, 1, NOW() - INTERVAL '4 days'),  -- Astraea -> A
(4, 3, 1, NOW() - INTERVAL '5 days'),  -- Leviathan -> A
(8, 3, 2, NOW() - INTERVAL '6 days'),  -- Kaelen -> B
(7, 3, 2, NOW() - INTERVAL '7 days'),  -- Boreas -> B
(5, 3, 3, NOW() - INTERVAL '8 days'),  -- Nyx -> C
(11, 3, 4, NOW() - INTERVAL '9 days'); -- Rhea -> D

-- 6. Insert Changelog Logs (TierRatingLogs)
INSERT INTO "TierRatingLogs" ("CharacterId", "TierListId", "OldTier", "NewTier", "Reason", "ChangedByUserId", "ChangedAt") VALUES
(1, 1, 1, 0, 'Exclusive weapon release boosted AoE skill damage multiplier by +25%. Top tier wave clearer.', 'admin', NOW() - INTERVAL '1 day'),
(2, 1, 1, 0, 'Burn stack tick rate enhanced in update 2.4. Melts high-defense frontline bosses effortlessly.', 'admin', NOW() - INTERVAL '2 days'),
(5, 2, 2, 0, 'Stealth piercing utility & turn-1 priority makes Nyx an essential opener in current Arena meta.', 'admin', NOW() - INTERVAL '1 day'),
(13, 2, NULL, 0, 'Newly recruited dark mage. High burst ultimate disables reaction skills entirely.', 'admin', NOW() - INTERVAL '1 day'),
(3, 3, 1, 0, 'Armor break duration increased from 2 to 3 turns, maximizing boss burn phases.', 'admin', NOW() - INTERVAL '1 day'),
(12, 1, 3, 4, 'Base speed scaling adjusted downwards. Replaced by faster turn-cycling vanguards.', 'admin', NOW() - INTERVAL '5 days');

-- 7. Insert Sample Skills for Characters
INSERT INTO "Skills" ("CharacterId", "Slot", "UpgradePriority", "Name", "Description", "Cooldown", "SoulBurnEffect", "SoulBurnCost", "ImageUrl") VALUES
(1, 1, 2, 'Starlight Pulse', 'Attacks the enemy with sacred energy, with a 50% chance to grant Speed Buff to the caster for 1 turn.', 0, NULL, 0, ''),
(1, 2, 3, 'Celestial Ward', 'Deploys a barrier around all allies equal to 20% of the caster Max Health for 2 turns.', 4, NULL, 0, ''),
(1, 3, 1, 'Supernova Collapse', 'Unleashes devastating radiant judgment on all enemies, dispelling 2 buffs and inflicting Defense Break for 2 turns.', 5, 'Increases damage dealt and ignores 30% resistance', 20, ''),

(2, 1, 3, 'Blazing Cleave', 'Slits through the target with molten blade. Inflicts Burn for 2 turns.', 0, NULL, 0, ''),
(2, 2, 2, 'Infernal Surge', 'Increases Attack (Greater) and Critical Damage of the caster for 3 turns. Grants an extra turn.', 4, NULL, 0, ''),
(2, 3, 1, 'Hellfire Extermination', 'Strikes the target with explosive fury. Damage increases proportionally to remaining enemy burn stacks.', 5, 'Grants skill nullifier for 1 turn', 10, ''),

(3, 1, 2, 'Windpierce Shot', 'Snipes the target vital point, ignoring 20% of target defense.', 0, NULL, 0, ''),
(3, 2, 3, 'Camouflage Tactics', 'Enters Stealth and increases Critical Chance by 50% for 2 turns.', 3, NULL, 0, ''),
(3, 3, 1, 'Gale Execution', 'Fires an armor-penetrating ballistic round. Deals massive damage scaling with target max health.', 4, 'Ignores damage sharing effects', 20, '');
