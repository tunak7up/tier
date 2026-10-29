namespace be.Models
{
    public enum Element { Flame, Water, Nature, Light, Dark }

    public enum Class { Defender, Warrior, Medic, Vanguard, Sniper, Caster }

    // public enum Tier { S, A, B, C, D }
    public enum Tier { T0, T0_5, T1, T1_5, T2, T3, T4 }
    public enum CategoryPVP { Bruiser, Cleaver, Opener, Anti_Opener, Support } //support can be buffer, healer, debuffer, ag pusher, tank
    public enum CategoryPVE { DPS, Debuffer, Support }
    public enum Mode { Arena, Guild_War }
    public enum TeamType { Offense, Defense }
}