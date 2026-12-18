"use strict";

import { character } from "./character.js";
import {item_templates, getItem} from "./items.js";

let enemy_templates = {};
let enemy_killcount = {};
//enemy templates; locations create new enemies based on them

class Enemy {
    constructor({name, 
                 id = null,
                 description, 
                 xp_value = 1, 
                 stats, 
                 rank,
                 loot_list = [], 
                 size = "small",
                 add_to_bestiary = true,
                 tags = [],
                 realm = 1,
                 spec = [],
                 loot_multi = 1,
                 spec_value = {},
                 image = "",
                 pos = 0,
                }) {
                    
        this.name = name;
            this.id = id ?? name;
        this.rank = rank; //only for the bestiary order; higher rank => higher in display
        this.description = description; //try to keep it short
        this.xp_value = xp_value;
        this.stats = stats;
        this.loot_multi = loot_multi;
        this.spec = spec;
        this.spec_value = spec_value;
        this.image = image;//image
        this.pos = 0;
        //only ma.gic & defense can be 0 in stats, other things will cause issues
        this.stats.max_health = stats.health;
        this.loot_list = loot_list;
        this.tags = {};
        this.realm = realm;
        for(let i = 0; i <tags.length; i++) {
            this.tags[tags[i]] = true;
        }
        this.tags[size] = true;

        this.add_to_bestiary = add_to_bestiary; //generally set it false only for SOME of challenges and keep true for everything else

        if(size !== "small" && size !== "medium" && size !== "large") {
            this.size = "small";
            //throw new Error(`No such enemy size option as "size"!`);
        } else {
            this.size = size;
        }

    }
    dispose(){
        this.image = null;
        this.loot_list = null;
        this.description = null;
        this.stats = null;
        this.realm = null;
        this.is_alive = false;
    }
    get_loot() {
        // goes through items and calculates drops
        // result is in form [{item: Item, count: item_count}, {...}, {...}]
        let loot = [];
        let item;
        for (let i = 0; i < this.loot_list.length; i++) {
            item = this.loot_list[i];
            if(!item_templates[item.item_name]) {
                console.warn(`Tried to loot an item "${item.item_name}" from "${this.name}", but such an item doesn't exist!`);
                continue;
            }
            
            let raw_chance = item.chance * this.get_droprate_modifier() ;
            if(item.ignore_luck) raw_chance = item.chance;
            let item_count = 0;
            item_count = Math.floor(raw_chance);
            let final_chance = raw_chance - item_count;
            if (final_chance>= Math.random()) item_count ++;
            // if ("count" in item) {
            //     item_count = Math.round(Math.random() * (item["count"]["max"] - item["count"]["min"]) + item["count"]["min"]);
            //     // calculates how much drops (from range min-max, both inclusive
            //   getItem({...item_templates[result_id], quality: selected_recipe.Q_able}))
            // }
                
            if(item_count != 0){
                if(item.quality != undefined) loot.push({ "item": getItem({...item_templates[item.item_name],quality:item.quality}), "count": item_count });
                else loot.push({ "item": getItem(item_templates[item.item_name]), "count": item_count });
            }
        }

        return loot;
    }

    get_droprate_modifier() {
        let droprate_modifier = this.loot_multi;
        droprate_modifier *= character.stats.full.luck;
        /*
        if(enemy_killcount[this.id] >= 999) {
            droprate_modifier = 0.1;
        } else if(enemy_killcount[this.id]) {
            droprate_modifier = 111/(111+enemy_killcount[this.id]);
        }
        */
        return droprate_modifier;
    }
}

//regular enemies
(function(){
    /*
    lore note:
    wolf rats are semi-ma.gical creatures that feed on natural ma.gical energy; cave near the village, where they live, is filled up with it on lower levels, 
    providing them with a perfect environment;
    rats on the surface are ones that were kicked out (because space is limited and they were weak), half starving and trying to quench their hunger by eating plants and stuff
    

    */
    enemy_templates["Starving wolf rat"] = new Enemy({
        name: "Starving wolf rat", 
        description: "Rat with size of a dog, starved and weakened", 
        xp_value: 1, 
        rank: 1,
        size: "small",
        tags: ["living", "beast", "wolf rat", "pest"],
        stats: {health: 2, attack: 5, agility: 6, attack_speed: 0.8, defense: 1}, 
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.01}
        ]
    });

    enemy_templates["Wolf rat"] = new Enemy({
        name: "Wolf rat", 
        description: "Rat with size of a dog",
        xp_value: 1, 
        rank: 1,
        size: "small",
        tags: ["living", "beast", "wolf rat", "pest"],
        stats: {health: 3, attack: 7, agility: 18, dexterity: 6, intuition: 7, attack_speed: 1, defense: 2}, 
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.01},
        ]
    });
    enemy_templates["Elite wolf rat"] = new Enemy({
        name: "Elite wolf rat",
        description: "Rat with size of a dog, much more ferocious than its relatives",
        xp_value: 4, 
        rank: 1,
        size: "small",
        tags: ["living", "beast", "wolf rat", "pest"],
        stats: {health: 80, attack: 32, agility: 30, dexterity: 24, intuition: 24, attack_speed: 1.5, defense: 8}, 
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.02},
        ]
    });
    enemy_templates["Elite wolf rat guardian"] = new Enemy({
        name: "Elite wolf rat guardian",
        description: "It's no longer dog-sized, but rather around the size of an average wolf, with thicker skin, longer claws and pure insanity in the eyes",
        xp_value: 10, 
        rank: 4,
        size: "medium",
        tags: ["living", "beast", "wolf rat", "monster"],
        stats: {health: 250, attack: 50, agility: 40, dexterity: 40, intuition: 50, attack_speed: 1.2, defense: 30},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.02},
            {item_name: "Weak monster bone", chance: 0.005},
        ]
    });

    enemy_templates["Starving wolf"] = new Enemy({
        name: "Starving wolf", description: "A large, wild and hungry canine", 
        xp_value: 3, 
        rank: 2,
        tags: ["living", "beast"],
        stats: {health: 150, attack: 25, agility: 34, dexterity: 34, intuition: 32, attack_speed: 1, defense: 12}, 
        loot_list: [
            {item_name: "Wolf fang", chance: 0.03},
            {item_name: "Wolf pelt", chance: 0.01},
        ],
        size: "medium",
    });

    enemy_templates["Young wolf"] = new Enemy({
        name: "Young wolf", 
        description: "A small, wild canine", 
        xp_value: 3, 
        rank: 2,
        tags: ["living", "beast"],
        stats: {health: 120, attack: 25, agility: 34, dexterity: 30, intuition: 24, attack_speed: 1.4, defense: 6}, 
        loot_list: [
            {item_name: "Wolf fang", chance: 0.03},
            {item_name: "Wolf pelt", chance: 0.01},
        ],
        size: "small",
    });

    enemy_templates["Wolf"] = new Enemy({
        name: "Wolf", 
        description: "A large, wild canine", 
        xp_value: 4, 
        rank: 3,
        tags: ["living", "beast"],
        stats: {health: 200, attack: 35, agility: 42, dexterity: 42, intuition: 32, attack_speed: 1.3, defense: 20}, 
        loot_list: [
            {item_name: "Wolf fang", chance: 0.04},
            {item_name: "Wolf pelt", chance: 0.02},
            {item_name: "High quality wolf fang", chance: 0.0005}
        ],
        size: "medium"
    });

    enemy_templates["Boar"] = new Enemy({
        name: "Boar", 
        description: "A large wild creature, with thick skin and large tusks", 
        xp_value: 8,
        rank: 4,
        tags: ["living", "beast"],
        stats: {health: 300, attack: 40, agility: 30, dexterity: 40, intuition: 40, attack_speed: 1, defense: 25},
        loot_list: [
            {item_name: "Boar hide", chance: 0.04},
            {item_name: "Boar meat", chance: 0.02},
            {item_name: "High quality boar tusk", chance: 0.0005},
        ],
        size: "medium"
    });

    //from now on,it's NekoRPG enemies!
    //seems rank only affacts sorting
    //基本上，rank按照纳可的[X幕X区]划分，如前10层的rank统一为11.
    //realm = 纳可中的境界
    //名称和颜色都由realm决定

    //白色境界：
    //敏捷参考值:1/2/6/16/40/100/240/550/1.3k（+版+50%）
    //速度参考值:1.0/1.0/1.0/1.1/1.1/1.1/1.2/1.2/1.2
    //参考掉落概率4%,同种掉落更高级的提升
    //经验获取：1个境界1次斐波那契
    
    


    enemy_templates["毛茸茸"] = new Enemy({
        name: "Fluffy",
        description: "An ordinary light-colored Slime",
        xp_value: 1, 
        rank: 1101,
        image: "image/enemy/E1101.png",
        realm: "<span class=realm_basic><b>Dust Rank: Novice</b></span>",
        size: "small",
        tags: [],
        stats: {health: 3, attack: 3, agility: 1, attack_speed: 1, defense: 0}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.04},
            {item_name: "初始黄宝石", chance:0.015},
            //0.05C(=)
        ]
    });

    enemy_templates["武装毛茸茸"] = new Enemy({
        name: "Armed Fluffy",
        description: "A light-colored Slime that got its hands on a sword and shield, but it slows it down",
        xp_value: 1, 
        rank: 1102,
        image: "image/enemy/E1102.png",
        realm: "<span class=realm_basic><b>Dust Rank: Novice</b></span>",
        size: "small",
        tags: [],
        stats: {health: 4, attack: 4, agility: 1, attack_speed: 0.8, defense: 0}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.01},
            {item_name: "金属残片", chance:0.01},
            {item_name: "初始黄宝石", chance:0.015},
            //0.06C(+0.01C)
        ],
    });

    enemy_templates["红毛茸茸"] = new Enemy({
        name: "Red Fluffy",
        description: "A mutant Slime, stronger overall than an ordinary Slime",
        xp_value: 1, 
        rank: 1103,
        image: "image/enemy/E1103.png",
        realm: "<span class=realm_basic><b>Dust Rank: Novice +</b></span>",
        size: "small",
        tags: [],
        
        stats: {health: 5, attack: 6, agility: 1.5, attack_speed: 1.0, defense: 0}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.06},
            {item_name: "初始黄宝石", chance:0.015},
            //0.07C(-0.01C)
        ],
    });

    enemy_templates["小飞蛾"] = new Enemy({
        name: "Small Moth",
        description: "A small-sized moth. Its ability to fly makes it extremely agile",
        xp_value: 1, 
        rank: 1104,
        image: "image/enemy/E1104.png",
        realm: "<span class=realm_basic><b>Dust Rank: Novice +</b></span>",
        size: "small",
        tags: [],
        
        spec: [2],

        stats: {health: 3, attack: 10, agility: 4, attack_speed: 1.0, defense: 0}, 
        loot_list: [
            {item_name: "飞蛾翅膀", chance: 0.01},
            {item_name: "初始黄宝石", chance:0.015},
            
            //0.09C(+0.01C)
        ],
    });

    enemy_templates["骸骨"] = new Enemy({
        name: "Skeleton",
        description: "The weakest of undead creatures",
        xp_value: 2, 
        rank: 1105,
        image: "image/enemy/E1105.png",
        realm: "<span class=realm_basic><b>Dust Rank: Adept</b></span>",
        size: "small",
        tags: [],
        
        spec: [],

        stats: {health: 12, attack: 7, agility: 1.8, attack_speed: 1.0, defense: 1}, 
        loot_list: [
            {item_name: "骨头", chance: 0.02},
            {item_name: "初始黄宝石", chance:0.045},
            
            //0.15C(-0.02C)
        ],
    });

    enemy_templates["武装红毛茸茸"] = new Enemy({
        name: "Armed Red Fluffy",
        description: "A mutant Slime equipped with sword and shield - it is no longer slowed down!",
        xp_value: 2, 
        rank: 1106,
        image: "image/enemy/E1106.png",
        realm: "<span class=realm_basic><b>Dust Rank: Adept</b></span>",
        size: "small",
        tags: [],
        stats: {health: 10, attack: 8, agility: 2.2, attack_speed: 1.0, defense: 2}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.06},
            {item_name: "金属残片", chance:0.02},
            {item_name: "初始黄宝石", chance:0.045},
            //0.17C(+0.01C)
        ],
    });

    enemy_templates["少年法师"] = new Enemy({
        name: "Young Mage",
        description: "A young mage. Magic attacks ignore the opponent's defense, but the mage itself is quite fragile",
        xp_value: 2, 
        rank: 1107,
        image: "image/enemy/E1107.png",
        realm: "<span class=realm_basic><b>Dust Rank: Adept +</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 6, attack: 3, agility: 3, attack_speed: 1.0, defense: 3}, 
        loot_list: [
            {item_name: "魔力碎晶", chance: 0.03},
            {item_name: "初始黄宝石", chance:0.045},
            
            //0.27C(+0.01C)
        ],
    });

    enemy_templates["微尘级野兽"] = new Enemy({
        name: "Dust Rank Wild Beast",
        description: "A juvenile Wild Beast from the Xuelo Continent, with tender and juicy meat",
        xp_value: 2, 
        rank: 1108,
        image: "image/enemy/E1108.png",
        realm: "<span class=realm_basic><b>Dust Rank: Adept +</b></span>",
        size: "small",
        spec: [3],
        tags: [],
        stats: {health: 14, attack: 12, agility: 3, attack_speed: 1.0, defense: 2}, 
        loot_list: [
            {item_name: "微尘·凶兽肉块", chance: 0.01},
            {item_name: "骨头", chance: 0.01},
            {item_name: "初始黄宝石", chance:0.045},

            //0.27C(+0.01C)
        ],
    });

    enemy_templates["废弃傀儡"] = new Enemy({
        name: "Abandoned Golem",
        description: "A rock Golem with nearly depleted energy, only retaining Dust Rank Advanced strength",
        xp_value: 3, 
        rank: 1109,
        image: "image/enemy/E1109.png",
        realm: "<span class=realm_basic><b>Dust Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 15, attack: 18, agility: 6, attack_speed: 1.0, defense: 6}, 
        loot_list: [
            {item_name: "坚硬石块", chance: 0.04},
            {item_name: "魔力碎晶", chance: 0.04},
            {item_name: "初始黄宝石", chance:0.075},
            
            //0.47C(-0.03C)
        ],
    });

    enemy_templates["黑毛茸茸"] = new Enemy({
        name: "Black Fluffy",
        description: "A mutant Slime slightly larger in size, surpassing its kin in strength",
        xp_value: 3, 
        rank: 1110,
        image: "image/enemy/E1110.png",
        realm: "<span class=realm_basic><b>Dust Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 8, attack: 16, agility: 6, attack_speed: 1.0, defense: 3}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.10},
            {item_name: "魔力碎晶", chance: 0.04},
            {item_name: "初始黄宝石", chance:0.075},
            //0.39C(-0.11C)
        ],
    });

    enemy_templates["荧光飞蛾"] = new Enemy({
        name: "Glowing Moth",
        description: "A mutant moth that emits a bright glow, inheriting the Small Moth's agility",
        xp_value: 3, 
        rank: 1111,
        image: "image/enemy/E1111.png",
        realm: "<span class=realm_basic><b>Dust Rank: Expert +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 42, attack: 21, agility: 16, attack_speed: 1.0, defense: 0}, 
        loot_list: [
            {item_name: "飞蛾翅膀", chance: 0.04},
            {item_name: "魔力碎晶", chance: 0.06},
            {item_name: "初始黄宝石", chance:0.075},
            //0.73C(-0.07C)
        ],
    });

    enemy_templates["橙毛茸茸"] = new Enemy({
        name: "Orange Fluffy",
        description: "Another Advanced mutant Slime. Stronger than the black version in every way",
        xp_value: 3, 
        rank: 1112,
        image: "image/enemy/E1112.png",
        realm: "<span class=realm_basic><b>Dust Rank: Expert +</b></span>",
        size: "small",
        spec: [2],
        tags: [],
        stats: {health: 20, attack: 30, agility: 12, attack_speed: 1.0, defense: 5}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.1},
            {item_name: "五彩凝胶", chance: 0.01},
            {item_name: "初始黄宝石", chance:0.075},
            //0.90C(+0.01C)
        ],
    });

    enemy_templates["聚灵骸骨"] = new Enemy({
        name: "Spirit-Gathering Skeleton",
        description: "It seized its sword and shield through its own strength! Do not underestimate it!",
        xp_value: 3, 
        rank: 1113,
        image: "image/enemy/E1113.png",
        realm: "<span class=realm_basic><b>Dust Rank: Expert +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 40, attack: 21, agility: 10, attack_speed: 1.0, defense: 9}, 
        loot_list: [
            {item_name: "骨头", chance: 0.1},
            {item_name: "金属残片", chance: 0.08},
            {item_name: "魔力碎晶", chance: 0.05},
            {item_name: "初始黄宝石", chance:0.075},

            //1.27C(+0.47C)   
        ],
    });

    enemy_templates["大飞蛾"] = new Enemy({
        name: "Large Moth",
        description: "A bigger moth, not very agile, but it can strike twice!",
        xp_value: 3, 
        rank: 1114,
        image: "image/enemy/E1114.png",
        realm: "<span class=realm_basic><b>Dust Rank: Expert +</b></span>",
        size: "small",
        spec: [3],
        tags: [],
        stats: {health: 33, attack: 18, agility: 8, attack_speed: 1.0, defense: 9}, 
        loot_list: [
            {item_name: "飞蛾翅膀", chance: 0.1},
            {item_name: "初始黄宝石", chance:0.075},
            //0.45C(-0.35C)
        ],

    });

    //以下是万物级怪物-NekoRPG-

    enemy_templates["血洛游卒"] = new Enemy({
        name: "Xuelo Wandering Soldier",
        description: "Legend has it that everyone who passes through Stage 1 has some trauma from this one..",
        xp_value: 5, 
        rank: 1115,
        image: "image/enemy/E1115.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 32, attack: 45, agility: 16, attack_speed: 1.1, defense: 8}, 
        loot_list: [
            {item_name: "魔力碎晶", chance: 0.1},
            {item_name: "金属残片", chance: 0.1},
            {item_name: "初始黄宝石", chance:0.12},
            //1.08C(-0.52C)
        ],
    });

    enemy_templates["石精"] = new Enemy({
        name: "Stone Spirit",
        description: "Each time you hit it, it loses at most 1 HP~",
        xp_value: 5, 
        rank: 1116,
        image: "image/enemy/E1116.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 4, attack: 36, agility: 12, attack_speed: 1.1, defense: 0}, 
        loot_list: [
            {item_name: "坚硬石块", chance: 0.2},
            {item_name: "魔力碎晶", chance: 0.04},
            {item_name: "初始黄宝石", chance:0.12},
            //1.32C(-0.28C)
        ],
    });

    enemy_templates["弱小意念"] = new Enemy({
        name: "Feeble Psyche",
        description: "The embodiment of a nightmare, yet with drops as colorful as a dream!",
        xp_value: 5, 
        rank: 1117,
        image: "image/enemy/E1117.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 48, attack: 49, agility: 20, attack_speed: 1.1, defense: 12}, 
        loot_list: [
            {item_name: "初始黄宝石", chance:0.12},
            {item_name: "五彩凝胶", chance: 0.04},
            //3.08C(+1.48C)
        ],
    });

    enemy_templates["聚魂骸骨"] = new Enemy({
        name: "Soul-Gathering Skeleton",
        description: "It has tempered its bones to a bronze hue, demonstrating its considerable strength",
        xp_value: 5, 
        rank: 1118,
        image: "image/enemy/E1118.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice</b></span>",
        size: "small",
        spec: [4],
        tags: [],
        stats: {health: 40, attack: 63, agility: 24, attack_speed: 1.1, defense: 14}, 
        loot_list: [
            {item_name: "铜骨", chance: 0.1},
            {item_name: "初始黄宝石", chance:0.12},
            //2.08C(+0.48C)
        ],
    });
    enemy_templates["青年法师"] = new Enemy({
        name: "Adolescent Mage",
        description: "A slightly older mage. Still ignores defense, and considerably more powerful",
        xp_value: 5, 
        rank: 1119,
        image: "image/enemy/E1119.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 70, attack: 17, agility: 24, attack_speed: 1.1, defense: 17}, 
        loot_list: [
            {item_name: "魔力碎晶", chance: 0.15},
            {item_name: "初始黄宝石", chance:0.12},
            //0.98C(-0.62C)
        ],
    });
    enemy_templates["武装橙毛茸茸"] = new Enemy({
        name: "Armed Orange Fluffy",
        description: "Legend says the color of ordinary/armed Slimes shifts like a rainbow as they grow stronger...",
        xp_value: 5, 
        rank: 1120,
        image: "image/enemy/E1120.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 120, attack: 56, agility: 24, attack_speed: 1.1, defense: 16}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.1},
            {item_name: "五彩凝胶", chance: 0.02},
            {item_name: "金属残片", chance:0.15},
            {item_name: "初始黄宝石", chance:0.12},
            {item_name: "初始蓝宝石", chance:0.015},

            //2.30C(-0.26C)
        ],
    });
    enemy_templates["万物级凶兽"] = new Enemy({
        name: "Myriad Rank Wild Beast",
        description: "At a similar evolution stage as the Dust Rank Wild Beast, but its larger body grants it greater strength... and more meat.",
        xp_value: 5, 
        rank: 1121,
        image: "image/enemy/E1121.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 360, attack: 50, agility: 24, attack_speed: 1.1, defense: 24}, 
        loot_list: [
            {item_name: "微尘·凶兽肉块", chance: 0.2},
            {item_name: "金属残片", chance:0.15},
            {item_name: "初始黄宝石", chance:0.12},
            {item_name: "初始蓝宝石", chance:0.015},

            //2.40C(-0.16C)
        ],
    });
    enemy_templates["习武孩童"] = new Enemy({
        name: "Martial Arts Child",
        description: "Some other family's kid who snuck over to the Na Family to learn techniques - they deserve a punishment!",
        xp_value: 5, 
        rank: 1122,
        image: "image/enemy/E1122.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Novice +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 120, attack: 72, agility: 24, attack_speed: 1.1, defense: 15}, 
        loot_list: [
            {item_name: "铜板", chance:0.4},
            {item_name: "铜板", chance:0.4},
            {item_name: "铜板", chance:0.4},
            {item_name: "大铜板", chance:0.2},
            {item_name: "初始黄宝石", chance:0.12},
            {item_name: "初始蓝宝石", chance:0.015},

            //2.30C(-0.26C)
        ],
    });
    enemy_templates["出芽茸茸"] = new Enemy({
        name: "Budding Fluffy",
        description: "That bud is the crystallization of its cultivation! But not even a single copper coin can be sold at Myriad Rank..",
        xp_value: 8, 
        rank: 1123,
        image: "image/enemy/E1123.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 180, attack: 84, agility: 40, attack_speed: 1.1, defense: 18}, 
        loot_list: [
            {item_name: "凝胶", chance: 0.1},
            {item_name: "魔力碎晶", chance: 0.1},
            {item_name: "五彩凝胶", chance: 0.05},
            {item_name: "初始黄宝石", chance:0.06},
            {item_name: "初始蓝宝石", chance:0.045},
            //4.55C(-0.55C)
        ],
    });
    enemy_templates["试炼木偶"] = new Enemy({
        name: "Trial Puppet",
        description: "Ave Musica, miracles made everyday (Fortuna)... Not that kind of puppet!",
        xp_value: 8, 
        rank: 1124,
        image: "image/enemy/E1124.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 240, attack: 69, agility: 40, attack_speed: 1.1, defense: 35}, 
        loot_list: [
            {item_name: "魔力碎晶", chance: 1},
            {item_name: "初始黄宝石", chance:0.06},
            {item_name: "初始蓝宝石", chance:0.045},
            //4.10C(-0.90C)
        ],
    });
    //1-2 below  
    enemy_templates["纳家待从"] = new Enemy({
        name: "Na Family Attendant",
        description: "An ordinary Na Family follower. Since they are on the city streets, they hold back their strength.",
        xp_value: 13, 
        rank: 1201,
        image: "image/enemy/E1201.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle</b></span>",
        size: "small",
        spec: [5],
        tags: [],
        stats: {health: 344, attack: 111, agility: 60, attack_speed: 1.1, defense: 44} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.008},
            {item_name: "银钱", chance: 0.1},
            {item_name: "金属残片", chance:0.4},
            //~16C
        ],
    });
    enemy_templates["轻型傀儡"] = new Enemy({
        name: "Light Golem",
        description: "A Golem made of painted iron sheeting, a bit stronger than its stone counterpart.",
        xp_value: 8, 
        rank: 1202,
        image: "image/enemy/E1202.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Expert +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 150, attack: 103, agility: 80, attack_speed: 1.2, defense: 33} , //都说了是轻型的！
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.008},
            {item_name: "金属残片", chance:0.3},
            {item_name: "合金残片", chance:0.05},
            //~9C
        ],
    });
    enemy_templates["出芽红茸茸"] = new Enemy({
        name: "Budding Red Fluffy",
        description: "Another member of the Fluffy family - though only marginally stronger than the Budding Fluffy.",
        xp_value: 8, 
        rank: 1203,
        image: "image/enemy/E1203.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Expert +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 97, attack: 97, agility: 60, attack_speed: 1.1, defense: 42} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.008},
            {item_name: "凝胶", chance:0.3},
            {item_name: "五彩凝胶", chance:0.1},
            {item_name: "魔力碎晶", chance:0.1},
            //~9C
        ],
    });
    enemy_templates["万物级异兽"] = new Enemy({
        name: "Myriad Rank Strange Beast",
        description: "A strange beast that wields restraining power. Its meat is extremely nutritious when enhanced by energy.",
        xp_value: 8, 
        rank: 1204,
        image: "image/enemy/E1204.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Expert +</b></span>",
        size: "small",
        spec: [5],
        tags: [],
        stats: {health: 840, attack: 128, agility: 60, attack_speed: 1.2, defense: 16} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "万物·凶兽肉块", chance:0.03},
            {item_name: "异兽皮", chance:0.01},
            //~9C
        ],
    });
    enemy_templates["高速傀儡"] = new Enemy({
        name: "High-Speed Golem",
        description: "A Golem made of lightweight alloy, sacrificing defense for speed",
        xp_value: 13, 
        rank: 1205,
        image: "image/enemy/E1205.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle</b></span>",
        size: "small",
        spec: [6],
        tags: [],
        stats: {health: 150, attack: 180, agility: 120, attack_speed: 1.1, defense: 0} , //不要忘记agi基准值是80，spd基准值还是1.1
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.015},
            {item_name: "金属残片", chance:0.2},
            {item_name: "合金残片", chance:0.1}
            //~16C
        ],
    });//需要3连击
    enemy_templates["黄毛茸茸"] = new Enemy({
        name: "Yellow Fluffy",
        description: "A tanky Fluffy that learned magic attacks!",
        xp_value: 13, 
        rank: 1206,
        image: "image/enemy/E1206.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 600, attack: 20, agility: 80, attack_speed: 1.1, defense: 45} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.015},
            {item_name: "凝胶", chance:0.3},
            {item_name: "五彩凝胶", chance:0.2},
            {item_name: "魔力碎晶", chance:0.15},
            
            //~16C
        ],
    });
    enemy_templates["纳家塑像"] = new Enemy({
        name: "Na Family Statue",
        description: "A mass-produced Golem statue by the Na Family. Not very powerful, but cheap.",
        xp_value: 13, 
        rank: 1207,
        image: "image/enemy/E1207.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 4, attack: 140, agility: 60, attack_speed: 1.1, defense: 0} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.015},
            {item_name: "坚硬石块", chance: 0.3},
            {item_name: "银钱", chance: 0.12},
            //~16C
        ],
    });
    enemy_templates["出芽橙茸茸"] = new Enemy({
        name: "Budding Orange Fluffy",
        description: "Its bud contains enough magical power to produce a batch of Rainbow Gel.",
        xp_value: 13, 
        rank: 1208,
        image: "image/enemy/E1208.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 300, attack: 175, agility: 90, attack_speed: 1.1, defense: 30} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.015},
            {item_name: "凝胶", chance: 0.4},
            {item_name: "五彩凝胶", chance:0.3},
            {item_name: "魔力碎晶", chance:0.15},
            //~26C
        ],
    });
    enemy_templates["森林野蝠"] = new Enemy({
        name: "Forest Wild Bat",
        description: "The red bat from floor 24 of the Magic Tower has reincarnated here, bringing a wound-deepening effect!",
        xp_value: 13, 
        rank: 1209,
        image: "image/enemy/E1209.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [7],
        tags: [],
        stats: {health: 440, attack: 120, agility: 90, attack_speed: 1.1, defense: 50} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.015},
            {item_name: "异兽皮", chance: 0.05},
            {item_name: "魔力碎晶", chance:0.15},
            //~26C
        ],
    });
    enemy_templates["血洛喽啰"] = new Enemy({
        name: "Xuelo Lackey",
        description: "Compared to its younger sibling, it appeared too late and was tragically forgotten",
        xp_value: 21, 
        rank: 1210,
        image: "image/enemy/E1210.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice</b></span>",
        size: "small",
        spec: [8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 700, attack: 151, agility: 120, attack_speed: 1.2, defense: 70} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.03},
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "合金残片", chance: 0.10},
            {item_name: "金属残片", chance: 0.40},
            {item_name: "红色刀币", chance: 0.02},
            //~50C
        ],
    });
    enemy_templates["百家小卒"] = new Enemy({
        name: "Hundred Clans Pawn",
        description: "A Hundred Clans Pawn that is not so determined - it will flee at the first minor injury.",
        xp_value: 13, 
        rank: 1211,
        image: "image/enemy/E1211.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle</b></span>",
        size: "small",
        spec: [2],
        tags: [],
        stats: {health: 660, attack: 144, agility: 90, attack_speed: 1.1, defense: 60} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.045},
            {item_name: "初始红宝石", chance:0.015},
            {item_name: "银钱", chance: 0.15},
            {item_name: "金属残片", chance: 0.30},
            //~16C
        ],
    });
    enemy_templates["下位佣兵"] = new Enemy({
        name: "Lower-Rank Mercenary",
        description: "A low-level Xuelo mercenary, guarding mediocre treasures",
        xp_value: 21, 
        rank: 1212,
        image: "image/enemy/E1212.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 560, attack: 230, agility: 120, attack_speed: 1.2, defense: 48} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.03},
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "合金残片", chance: 0.12},
            {item_name: "银钱", chance: 0.25},
            {item_name: "铁锭", chance: 0.25},
            //50C
        ],
    });
    enemy_templates["地龙荒兽"] = new Enemy({
        name: "Earth Dragon Wild Beast",
        description: "A strange beast that capitalizes on its racial advantage with a preemptive strike strategy",
        xp_value: 21, 
        rank: 1213,
        image: "image/enemy/E1213.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice</b></span>",
        size: "small",
        spec: [4],
        tags: [],
        stats: {health: 190, attack: 340, agility: 120, attack_speed: 1.2, defense: 60} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.03},
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "异兽皮", chance: 0.08},
            {item_name: "万物·凶兽肉块", chance: 0.08},
            //~50C
        ],
    });
    enemy_templates["毒虫"] = new Enemy({
        name: "Poison Bug",
        description: "A strangely structured slime. When fighting it, stats are reversed!",
        xp_value: 21, 
        rank: 1214,
        image: "image/enemy/E1214.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice</b></span>",
        size: "small",
        spec: [9],
        tags: [],
        stats: {health: 560, attack: 230, agility: 120, attack_speed: 1.2, defense: 48} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.03},
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "魔力碎晶", chance: 0.5},
            {item_name: "异兽皮", chance: 0.12},

            //~50C
        ],
    });
    enemy_templates["精壮青年"] = new Enemy({
        name: "Strapping Youth",
        description: "A strapping young man from Yangang City, his strength is above average among his peers",
        xp_value: 21, 
        rank: 1215,
        image: "image/enemy/E1215.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 900, attack: 181, agility: 140, attack_speed: 1.2, defense: 40} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.03},
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "红色刀币", chance: 0.01},
            {item_name: "银钱", chance: 0.4},
            //~50C
            //{item_name: "铁剑·改", count: [1], quality: [81, 100], chance: 0.2},
        ],
    });enemy_templates["法师学徒"] = new Enemy({
        name: "Mage Apprentice",
        description: "A stronger mage than the Adolescent Mage, who has learned new spells",
        xp_value: 21, 
        rank: 1216,
        image: "image/enemy/E1216.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice +</b></span>",
        size: "small",
        spec: [10],
        tags: [],
        stats: {health: 900, attack: 240, agility: 150, attack_speed: 1.2, defense: 80} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.03},
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "魔力碎晶", chance: 0.5},
            {item_name: "红色刀币", chance: 0.08},
            //~90C
        ],
    });
    enemy_templates["生灵骸骨"] = new Enemy({
        name: "Living Skeleton",
        description: "An undead that has condensed flesh onto a Soul-Gathering Skeleton, balancing offense and defense.",
        xp_value: 21, 
        rank: 1217,
        image: "image/enemy/E1217.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1120, attack: 236, agility: 160, attack_speed: 1.2, defense: 105} , 
        loot_list: [
            {item_name: "初始蓝宝石", chance:0.03},
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "铜骨", chance: 0.6},
            {item_name: "万物·凶兽肉块", chance: 0.15},
            {item_name: "异兽皮", chance: 0.1},
            //~90C
        ],
    });
    enemy_templates["腐蚀质石精"] = new Enemy({
        name: "Corrosive Stone Spirit",
        description: "A large rock outside the city. Not very hostile - it will retreat at minor injuries.",
        xp_value: 34, 
        rank: 1301,
        image: "image/enemy/E1301.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1770, attack: 380, agility: 200, attack_speed: 1.2, defense: 160},
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "毒液", chance:0.08},
            //应为160C
        ],
    });
    enemy_templates["绿毛茸茸"] = new Enemy({
        name: "Green Fluffy",
        description: "Fluffy family - wild exclusive edition",
        xp_value: 21, 
        rank: 1302,
        image: "image/enemy/E1302.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 375, attack: 438, agility: 160, attack_speed: 1.2, defense: 135},
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "五彩凝胶", chance:0.5},
            {item_name: "灵液", chance:0.01},
            //应为90C
        ],
    });
    enemy_templates["荒野蜂"] = new Enemy({
        name: "Wasteland Wasp",
        description: "A mutated giant wasp. Its venom can weaken its enemies.",
        xp_value: 21, 
        rank: 1303,
        image: "image/enemy/E1303.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice +</b></span>",
        size: "small",
        spec: [8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 850, attack: 360, agility: 180, attack_speed: 1.2, defense: 90},
        loot_list: [
            {item_name: "初始绿宝石", chance:0.03},
            {item_name: "毒液", chance:0.04},
            //应为90C
        ],
    });
    enemy_templates["切叶虫茧"] = new Enemy({
        name: "Leafcutter Cocoon",
        description: "A butterfly that has emerged from its cocoon. Its sharp forelegs can tear enemies apart.",
        xp_value: 21, 
        rank: 1304,
        image: "image/enemy/E1304.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Novice +</b></span>",
        size: "small",
        spec: [7],
        tags: [],
        stats: {health: 520, attack: 380, agility: 140, attack_speed: 1.2, defense: 150}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "天蚕丝", chance:0.03},
            //应为90C
        ],
    });
    enemy_templates["花灵液"] = new Enemy({
        name: "Floral Spirit Slime",
        description: "A mutant variant of the Green Fluffy. Its irregular form gives it both agility and damage absorption.",
        xp_value: 34, 
        rank: 1305,
        image: "image/enemy/E1305.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1400, attack: 415, agility: 220, attack_speed: 1.2, defense: 50}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "灵液", chance:0.06},
            //应为160C
        ],
    });
    enemy_templates["燕岗领从者"] = new Enemy({
        name: "Yangang Domain Follower",
        description: "A common cultivator found everywhere. Modest in cultivation, modest in wealth.",
        xp_value: 34, 
        rank: 1306,
        image: "image/enemy/E1306.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert</b></span>",
        size: "small",
        spec: [3],
        tags: [],
        stats: {health: 1400, attack: 464, agility: 240, attack_speed: 1.2, defense: 190}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "银钱", chance:0.6},
            {item_name: "红色刀币", chance:0.1},
            //应为160C
        ],
    });
    enemy_templates["野生幽灵"] = new Enemy({
        name: "Wild Ghost",
        description: "A ghost that has survived in the wilderness. Very fragile, but elusive.",
        xp_value: 34, 
        rank: 1307,
        image: "image/enemy/E1307.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert</b></span>",
        size: "small",
        spec: [2],
        tags: [],
        stats: {health: 290, attack: 875, agility: 360, attack_speed: 1.2, defense: 125}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            //{item_name: "潮汐·凶兽肉排", chance:1.0},
            //应为160C
        ],
    });
    enemy_templates["荒兽尼尔"] = new Enemy({
        name: "Wild Beast Niel",
        description: "An avian Wild Beast. Well-muscled with thick hide.",
        xp_value: 34, 
        rank: 1308,
        image: "image/enemy/E1308.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert +</b></span>",
        size: "small",
        spec: [5],
        tags: [],
        stats: {health: 1080, attack: 910, agility: 320, attack_speed: 1.2, defense: 190}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "天蚕丝", chance:0.04},
            {item_name: "潮汐·凶兽肉块", chance:0.03},
            //应为260C
        ],
    });
    enemy_templates["司雍世界修士"] = new Enemy({
        name: "Siyong World Cultivator",
        description: "A slightly rarer ordinary cultivator, considered strong among Tidal Rank Advanced.",
        xp_value: 34, 
        rank: 1309,
        image: "image/enemy/E1309.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1080, attack: 550, agility: 300, attack_speed: 1.2, defense: 230}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "精钢锭", chance:0.5},
            {item_name: "银钱", chance:0.5},
            //应为260C
        ],
    });
    enemy_templates["潮汐级荒兽"] = new Enemy({
        name: "Tidal Rank Wild Beast",
        description: "A ground-dwelling Wild Beast, with slightly more meat than Wild Beast Niel",
        xp_value: 34, 
        rank: 1310,
        image: "image/enemy/E1310.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 870, attack: 610, agility: 300, attack_speed: 1.2, defense: 190}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "潮汐·凶兽肉块", chance:0.05},
            //应为260C
        ],
    });
    enemy_templates["掠原蝠"] = new Enemy({
        name: "Plains Raider Bat",
        description: "A small Wild Beast known for its speed - it will snatch a bit of everything",
        xp_value: 34, 
        rank: 1311,
        image: "image/enemy/E1311.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 720, attack: 670, agility: 360, attack_speed: 1.2, defense: 210}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "灵液", chance:0.03},
            {item_name: "毒液", chance:0.03},
            {item_name: "异兽皮", chance:0.15},
            //应为260C
        ],
    });
    enemy_templates["黑夜傀儡"] = new Enemy({
        name: "Night Golem",
        description: "A Golem spontaneously formed within rocks, often with gemstones embedded in its body",
        xp_value: 55, 
        rank: 1312,
        image: "image/enemy/E1312.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1600, attack: 585, agility: 360, attack_speed: 1.2, defense: 320}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.2},
            {item_name: "初始绿宝石", chance:0.2},
            //应为500C
        ],
    });
    enemy_templates["来一口"] = new Enemy({
        name: "Take a Bite",
        description: "A Magical Creature that lurks underground, specifically targeting an adventurer's weak defensive areas, extremely troublesome",
        xp_value: 55, 
        rank: 1313,
        image: "image/enemy/E1313.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle</b></span>",
        size: "small",
        spec: [0,7],
        tags: [],
        stats: {health: 700, attack: 288, agility: 300, attack_speed: 1.2, defense: 288}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "毒液", chance:0.20},
            {item_name: "异兽皮", chance:0.20},
            //应为500C
        ],
    });
    enemy_templates["绿原行者"] = new Enemy({
        name: "Green Plains Wanderer",
        description: "An old man who exhausted his potential but barely reached Peak Tidal Rank, willing to pay any price for a chance at Earth Rank",
        xp_value: 55, 
        rank: 1314,
        image: "image/enemy/E1314.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 2000, attack: 700, agility: 270, attack_speed: 1.2, defense: 350}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "煤炭", chance:0.15},
            {item_name: "异兽皮", chance:0.60},
            //应为500C
        ],
    });
    enemy_templates["初生鬼"] = new Enemy({
        name: "Newborn Wraith",
        description: "A Magical Creature formed from the resentment of dead adventurers. Having died in poverty, it craved money to its last breath.",
        xp_value: 55, 
        rank: 1315,
        image: "image/enemy/E1315.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle</b></span>",
        size: "small",
        spec: [18],
        spec_value:{18:2000},
        tags: [],
        stats: {health: 3430, attack: 720, agility: 400, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.04},
            {item_name: "初始绿宝石", chance:0.02},
            {item_name: "煤炭", chance:0.15},
            //应为500C
        ],
    });
    enemy_templates["燕岗领佣兵"] = new Enemy({
        name: "Yangang Domain Mercenary",
        description: "The first Earth Rank enemy. Friendly reminder: EXP gain rate doubles for Earth Rank and above!",
        xp_value: 144, 
        rank: 1316,
        image: "image/enemy/E1316.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [3],
        tags: [],
        stats: {health: 2990, attack: 1225, agility: 600, attack_speed: 1.2, defense: 400}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.01},
            {item_name: "毒液", chance:0.6},
            {item_name: "紫铜锭", chance:0.2},
            //应为5X
        ],
    });

    enemy_templates["冷冻火"] = new Enemy({
        name: "Frozen Flame",
        description: "Don't think about fighting a war of attrition against it... unless you can kill it through defense.",
        xp_value: 55, 
        rank: 1317,
        image: "image/enemy/E1317.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [12],//时封
        tags: [],
        stats: {health: 2100, attack: 750, agility: 360, attack_speed: 1.2, defense: 100}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.02},
            {item_name: "初始绿宝石", chance:0.04},
            {item_name: "灵液", chance:0.35},
            //应为900C
        ],
    });

    enemy_templates["缠绕骸骨"] = new Enemy({
        name: "Entwined Skeleton",
        description: "An enhanced version of the Living Skeleton. The bones on it are top-quality materials!",
        xp_value: 55, 
        rank: 1318,
        image: "image/enemy/E1318.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1350, attack: 960, agility: 400, attack_speed: 1.2, defense: 240}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.02},
            {item_name: "初始绿宝石", chance:0.04},
            {item_name: "天蚕丝", chance:0.2},
            {item_name: "润灵铜骨", chance:0.03},
            //应为900C
        ],
    });

    
    enemy_templates["灵蔓茸茸"] = new Enemy({
        name: "Spirit Vine Fluffy",
        description: "A Fluffy containing ferocious power. Wild Beasts nearby are influenced by it and become aggressive",
        xp_value: 55, 
        rank: 1319,
        image: "image/enemy/E1319.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [11],
        tags: [],
        stats: {health: 3430, attack: 720, agility: 400, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "初始红宝石", chance:0.02},
            {item_name: "初始绿宝石", chance:0.04},
            {item_name: "毒液", chance:0.15},
            {item_name: "灵液", chance:0.10},
            {item_name: "天蚕丝", chance:0.15},
            //应为900C
        ],
    });
    enemy_templates["夜行幽灵"] = new Enemy({
        name: "Night-Stalking Ghost",
        description: "The only Tidal Rank Magical Creature in the Dungeon. It survived thanks to the convenience of lamplight.",
        xp_value: 55, 
        rank: 1401,
        image: "image/enemy/E1401.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [13],
        tags: [],
        stats: {health: 1000, attack: 1800, agility: 700, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.02},
            {item_name: "灵液", chance:0.36},
            //{item_name: "宝石吊坠", chance:1}
            //应为900C
        ],
    });
    enemy_templates["石风家族剑士"] = new Enemy({
        name: "Shifeng Family Swordsman",
        description: "Being a branch of a branch of the family, there is no need to worry about the city lord coming after you for fighting him",
        xp_value: 144, 
        rank: 1402,
        image: "image/enemy/E1402.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 4000, attack: 1450, agility: 800, attack_speed: 1.2, defense: 500}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.01},
            {item_name: "断剑", chance:0.025},
            {item_name: "紫铜锭", chance:0.18},
            //应为5X
        ],
    });
    enemy_templates["能量络合球"] = new Enemy({
        name: "Energy Binding Sphere",
        description: "A lifeform generated from pure organized energy. Naturally uses magic attacks, but extremely fragile.",
        xp_value: 144, 
        rank: 1403,
        image: "image/enemy/E1403.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 980, attack: 830, agility: 830, attack_speed: 1.2, defense: 830}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.01},
            {item_name: "大地级魂魄", chance:0.06},
            //应为5X
        ],
    });
    enemy_templates["短视蝠"] = new Enemy({
        name: "Shortsighted Bat",
        description: "Its enormous eyeballs don't actually improve its vision... it seems to have forgotten how convex lenses work.",
        xp_value: 144, 
        rank: 1404,
        image: "image/enemy/E1404.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 7500, attack: 1300, agility: 650, attack_speed: 1.2, defense: 800}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.01},
            {item_name: "巨型眼球", chance:0.05},
            //应为5X
        ],
    });
    enemy_templates["金衣除草者"] = new Enemy({
        name: "Golden-Robed Weeder",
        description: "Its formation technique is a bit slow to set up, but the effect is still very powerful.",
        xp_value: 144, 
        rank: 1405,
        image: "image/enemy/E1405.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [14],
        tags: [],
        stats: {health: 1920, attack: 2580, agility: 880, attack_speed: 0.9, defense: 280}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.01},
            {item_name: "断剑", chance:0.03},
            {item_name: "润灵铜骨", chance:0.25},
            //应为5X
        ],
    });
    enemy_templates["阴暗茸茸"] = new Enemy({
        name: "Shadow Fluffy",
        description: "Its absolute darkness reverses the rules of offense and defense. But who says that has to be a bad thing?",
        xp_value: 144, 
        rank: 1406,
        image: "image/enemy/E1406.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [9],
        tags: [],
        stats: {health: 5800, attack: 1150, agility: 900, attack_speed: 1.2, defense: 300}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.01},
            {item_name: "大地级魂魄", chance:0.045},
            {item_name: "A1·能量核心", chance:0.02},
            //应为5X
        ],
    });
    enemy_templates["地宫妖偶"] = new Enemy({
        name: "Dungeon Puppet",
        description: "A puppet that learned restraint techniques from reading books in the Dungeon. By the way, restraint has topped the \"trap effects\" chart at number two!",
        xp_value: 144, 
        rank: 1407,
        image: "image/enemy/E1407.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [5],
        tags: [],
        stats: {health: 3000, attack: 2500, agility: 900, attack_speed: 1.2, defense: 600}, 
        loot_list: [
            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.01},
            {item_name: "牵制-从入门到入土", chance:0.01},
            //应为5X
        ],
    });
     enemy_templates["地宫虫卒"] = new Enemy({
        name: "Dungeon Bug Soldier",
        description: "It read more books and discovered restraint is a huge trap. Unfortunately, its own stats aren't great..",
        xp_value: 233, 
        rank: 1408,
        image: "image/enemy/E1408.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 6400, attack: 1700, agility: 1200, attack_speed: 1.2, defense: 750}, 
        loot_list: [

            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.02},
            {item_name: "牵制-从入门到入土", chance:0.001},
            {item_name: "断剑", chance:0.05},
            {item_name: "润灵铜骨", chance:0.5},
            //应为9X
        ],
    });
    enemy_templates["地刺"] = new Enemy({
        name: "Earth Spike",
        description: "A spiky Fluffy lurking in the shadows. It lost its capture skill - but then again, all Magical Creatures here have capture skills.",
        xp_value: 233, 
        rank: 1409,
        image: "image/enemy/E1409.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 6300, attack: 2400, agility: 1080, attack_speed: 1.2, defense: 1200}, 
        loot_list: [

            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.02},
            {item_name: "巨型眼球", chance:0.06},
            {item_name: "A1·能量核心", chance:0.02},
            //应为9X
        ],
    });
    enemy_templates["探险者亡魂"] = new Enemy({
        name: "Explorer's Vengeful Spirit",
        description: "Going dark makes you ten times stronger, going clean makes you thirty percent weaker. And here you can see the former in action~",
        xp_value: 233, 
        rank: 1410,
        image: "image/enemy/E1410.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [15],
        tags: [],
        stats: {health: 3000, attack: 4000, agility: 1600, attack_speed: 1.2, defense: 1500}, 
        loot_list: [

            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.02},
            {item_name: "大地级魂魄", chance:0.225},
            {item_name: "A1·能量核心", chance:0.06},
            //应为9X
            //因为这玩意真的太强了所以翻了三倍
        ],
    });
    enemy_templates["布菇妖"] = new Enemy({
        name: "Cloth Mushroom Fiend",
        description: "Its spores contain a weakening toxin. While its traces have long vanished from the outside world, it spreads freely in the dark Dungeon.",
        xp_value: 233, 
        rank: 1411,
        image: "image/enemy/E1411.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 7000, attack: 2250, agility: 1400, attack_speed: 1.2, defense: 400}, 
        loot_list: [

            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.02},
            {item_name: "紫铜锭", chance:0.35},
            {item_name: "毒液", chance:1.0},
            //应为9X
        ],
    });
    enemy_templates["腾风塑像"] = new Enemy({
        name: "Storm Statue",
        description: "Like a true tempest! Swift Wind? A mere crude imitation of this one!",
        xp_value: 233, 
        rank: 1412,
        image: "image/enemy/E1412.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [16],
        tags: [],
        stats: {health: 2800, attack: 1800, agility: 1600, attack_speed: 1.2, defense: 1000}, 
        loot_list: [

            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.02},
            {item_name: "断剑", chance:0.06},
            {item_name: "A1·能量核心", chance:0.02},
            //应为9X
        ],
    });
    enemy_templates["出芽黄茸茸"] = new Enemy({
        name: "Budding Yellow Fluffy",
        description: "A noble-blooded Yellow Fluffy - sprouting a bud means entering Earth Rank. Of course, the 99.8% of Yellow Fluffies who died won't have any complaints about that.",
        xp_value: 233, 
        rank: 1413,
        image: "image/enemy/E1413.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 4200, attack: 800, agility: 1500, attack_speed: 1.2, defense: 800}, 
        loot_list: [

            {item_name: "高级黄宝石", chance:0.04},
            {item_name: "高级蓝宝石", chance:0.02},
            {item_name: "A1·能量核心", chance:0.06},
            //应为9X
        ],
    });
    enemy_templates["大地级卫戍"] = new Enemy({
        name: "Earth Rank Garrison",
        description: "I was once the Wall of Sighs here, until Sayuki discovered that an extra 0 had been added to the def value..",
        xp_value: 377, 
        rank: 1414,
        image: "image/enemy/E1414.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 5500, attack: 3360, agility: 1800, attack_speed: 1.2, defense: 1280}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.04},
            {item_name: "高级红宝石", chance:0.005},
            {item_name: "地宫金属锭", chance:0.03},
            //应为16X
        ],
    });
    //1-5
    enemy_templates["地宫看门人"] = new Enemy({
        name: "Dungeon Gatekeeper",
        description: "You can't escape now.. but it isn't that strong anymore!",
        xp_value: 987, 
        rank: 1501,
        image: "image/enemy/E1501.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 27000, attack: 7500, agility: 6000, attack_speed: 1.2, defense: 3750}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.04},
            {item_name: "高级绿宝石", chance:0.005},
            {item_name: "A1·能量核心", chance:0.2},
            {item_name: "黑色刀币", chance:0.05},
            //应为50X
        ],
    });
    enemy_templates["行走树妖"] = new Enemy({
        name: "Walking Tree Fiend",
        description: "The hurricane mechanic makes it not much easier to deal with than the Boss version...",
        xp_value: 377, 
        rank: 1502,
        image: "image/enemy/E1502.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2</b></span>",
        size: "small",
        spec: [16],
        tags: [],
        stats: {health: 13500, attack:2900, agility: 3000, attack_speed: 1.2, defense: 1800}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.04},
            {item_name: "高级红宝石", chance:0.005},
            {item_name: "A1·能量核心", chance:0.12},
            //应为16X
        ],
    });
    enemy_templates["深邃之影"] = new Enemy({
        name: "Abyssal Shadow",
        description: "An Elite Wild Beast from the upper layers, overflowing in abundance at the core",
        xp_value: 377, 
        rank: 1503,
        image: "image/enemy/E1503.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2</b></span>",
        size: "small",
        spec: [17],
        tags: [],
        stats: {health: 8100, attack:4800, agility: 3000, attack_speed: 1.2, defense: 2000}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.04},
            {item_name: "高级红宝石", chance:0.005},
            {item_name: "流动凝胶", chance:0.03},
            //应为16X
        ],
    });
    enemy_templates["抽丝鬼"] = new Enemy({
        name: "Silk-Drawing Ghost",
        description: "An evolved ghost from the Dungeon. Like all ghost-type Magical Creatures, its body is fragile but its attacks are devastating.",
        xp_value: 377, 
        rank: 1504,
        image: "image/enemy/E1504.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2</b></span>",
        size: "small",
        spec: [6,7],
        tags: [],
        stats: {health: 3750, attack:5000, agility: 3600, attack_speed: 1.2, defense: 900}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.04},
            {item_name: "高级红宝石", chance:0.005},
            {item_name: "大地级魂魄", chance:0.20},
            //应为16X
        ],
    });
    enemy_templates["燕岗堕落狩士"] = new Enemy({
        name: "Yangang Fallen Hunter",
        description: "An Earth Rank hunter who has fallen into madness. He became stronger, but at what cost?",
        xp_value: 377, 
        rank: 1505,
        image: "image/enemy/E1505.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 3000, attack:5500, agility: 4200, attack_speed: 1.2, defense: 3000}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.04},
            {item_name: "高级红宝石", chance:0.005},
            {item_name: "断剑", chance:0.25},
            //应为16X
        ],
    });
    enemy_templates["二极蝠"] = new Enemy({
        name: "Bipolar Bat",
        description: "Fusing ice and flame within itself, it has gained synchronized power. At least it doesn't steal agility...",
        xp_value: 610, 
        rank: 1506,
        image: "image/enemy/E1506.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [19],
        tags: [],
        stats: {health: 22200, attack:4800, agility: 3750, attack_speed: 1.2, defense: 1000}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.03},
            {item_name: "高级红宝石", chance:0.02},
            {item_name: "霜炙皮草", chance:0.05},
            {item_name: "大地级魂魄", chance:0.10},
            //应为28X
        ],
    });
    enemy_templates["凶戾骨将"] = new Enemy({
        name: "Ferocious Bone General",
        description: "Hey hey, attack check point! The Explorer's Vengeful Spirit bug will never happen again~",
        xp_value: 987, 
        rank: 1507,
        image: "image/enemy/E1507.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3</b></span>",
        size: "small",
        spec: [12],
        tags: [],
        stats: {health: 8450, attack:8880, agility: 6000, attack_speed: 1.2, defense: 4440}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.04},
            {item_name: "高级绿宝石", chance:0.005},
            {item_name: "A1·能量核心", chance:0.2},
            {item_name: "大地级魂魄", chance:0.3},
            //应为50X
        ],
    });
    enemy_templates["武装绿毛茸茸"] = new Enemy({
        name: "Armed Green Fluffy",
        description: "As a higher-tier Fluffy, it needs to reach the third stage before it can form a bud. However, the Dungeon metal it stole is quite good!",
        xp_value: 610, 
        rank: 1508,
        image: "image/enemy/E1508.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 8900, attack:6000, agility: 4800, attack_speed: 1.2, defense: 2400}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.03},
            {item_name: "高级红宝石", chance:0.02},
            {item_name: "流动凝胶", chance:0.04},
            {item_name: "地宫金属锭", chance:0.04},
            //应为28X
        ],
    });
    enemy_templates["二阶荒兽"] = new Enemy({
        name: "Stage Two Wild Beast",
        description: "At last - an edible Wild Beast appears in the Dungeon! The Heaven Sword is nothing against its paltry 3400 attack.",
        xp_value: 610, 
        rank: 1509,
        image: "image/enemy/E1509.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [20],
        tags: [],
        stats: {health: 10500, attack:3400, agility: 4800, attack_speed: 1.2, defense: 2600}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.03},
            {item_name: "高级红宝石", chance:0.02},
            {item_name: "地宫·荒兽肉块", chance:0.09},
            {item_name: "巨型眼球", chance:0.10},
            //应为28X
        ],
    });
    enemy_templates["地下岩火"] = new Enemy({
        name: "Underground Magma Flame",
        description: "How come it doesn't have Time Seal? Did the Stage Three Skeleton snatch it away?",
        xp_value: 610, 
        rank: 1510,
        image: "image/enemy/E1510.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1080, attack:16000, agility: 5400, attack_speed: 1.2, defense: 4000}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.03},
            {item_name: "高级红宝石", chance:0.02},
            {item_name: "大地级魂魄", chance:0.45},
            //应为28X
        ],
    });
    enemy_templates["初级魔法师"] = new Enemy({
        name: "Novice Mage",
        description: "Of all things to learn, it learned restraint.. Can you guess why it got stuck at Novice level?",
        xp_value: 610, 
        rank: 1511,
        image: "image/enemy/E1511.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [0,5],
        tags: [],
        stats: {health: 7500, attack:3000, agility: 5500, attack_speed: 1.2, defense: 3000}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.03},
            {item_name: "高级红宝石", chance:0.02},
            {item_name: "霜炙皮草", chance:0.07},
            //应为28X
        ],
    });
    enemy_templates["喵咕哩"] = new Enemy({
        name: "Miaoguli",
        description: "~True God Descends~ Stats and mechanics combined - the spirit body has chased you all the way to this RPG!",
        xp_value: 1587, 
        rank: 1512,
        image: "image/enemy/E1512.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3 +</b></span>",
        size: "small",
        spec: [21],
        spec_value:{21:8000},
        tags: [],
        stats: {health: 36500, attack:10040, agility: 8000, attack_speed: 1.2, defense: 2333}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.03},
            {item_name: "高级绿宝石", chance:0.02},
            {item_name: "流动凝胶", chance:0.18},
            //应为89X
        ],
    });
    enemy_templates["颂歌符文"] = new Enemy({
        name: "Anthem Rune",
        description: "It really looks just like an aura monster... yet turns out it isn't.",
        xp_value: 610, 
        rank: 1513,
        image: "image/enemy/E1513.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [22],
        tags: [],
        stats: {health: 16900, attack:5750, agility: 5750, attack_speed: 1.2, defense: 1800}, 
        loot_list: [
            {item_name: "高级蓝宝石", chance:0.03},
            {item_name: "高级红宝石", chance:0.02},
            {item_name: "A1·能量核心", chance:0.25},
            //应为28X
        ],
    });
    enemy_templates["地宫执法者"] = new Enemy({
        name: "Dungeon Enforcer",
        description: "Seemingly a construct left behind by the Dungeon's master, but its frenzied aura has left it knowing only slaughter",
        xp_value: 987, 
        rank: 1514,
        image: "image/enemy/E1514.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3</b></span>",
        size: "small",
        spec: [0,23],
        tags: [],
        stats: {health: 9999, attack:6999, agility: 6000, attack_speed: 1.2, defense: 3499}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.04},
            {item_name: "高级绿宝石", chance:0.005},
            {item_name: "黑色刀币", chance:0.05},
            //应为50X
        ],
    });
    enemy_templates["出芽绿茸茸"] = new Enemy({
        name: "Budding Green Fluffy",
        description: "Natural secret art: Triple Strike! However, activating the secret art seems to drain its life force..",
        xp_value: 987, 
        rank: 1515,
        image: "image/enemy/E1515.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3</b></span>",
        size: "small",
        spec: [6],
        tags: [],
        stats: {health: 5000, attack:7600, agility: 4800, attack_speed: 1.2, defense: 3800}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.04},
            {item_name: "高级绿宝石", chance:0.005},
            {item_name: "A1·能量核心", chance:0.1},
            {item_name: "流动凝胶", chance:0.08},
            //应为50X
        ],
    });
    enemy_templates["巨型蜘蛛"] = new Enemy({
        name: "Giant Spider",
        description: "Only two of its legs are strong enough, so it can only do a double strike. The gel it drops is made from spider silk.",
        xp_value: 987, 
        rank: 1516,
        image: "image/enemy/E1516.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3</b></span>",
        size: "small",
        spec: [3],
        tags: [],
        stats: {health: 8000, attack:9500, agility: 7800, attack_speed: 1.2, defense: 4000}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.04},
            {item_name: "高级绿宝石", chance:0.005},
            {item_name: "流动凝胶", chance:0.10},
            //应为50X
        ],
    });
    enemy_templates["地穴飞鸟"] = new Enemy({
        name: "Cave Flying Bird",
        description: "A giant bird that endlessly flies around the Dungeon because its pathfinding system broke down.",
        xp_value: 987, 
        rank: 1517,
        image: "image/enemy/E1517.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 17500, attack:8000, agility: 7200, attack_speed: 1.2, defense: 3500}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.04},
            {item_name: "高级绿宝石", chance:0.005},
            {item_name: "地宫·荒兽肉块", chance:0.075},
            {item_name: "巨型眼球", chance:0.15},
            {item_name: "霜炙皮草", chance:0.10},
            //应为50X
        ],
    });
    enemy_templates["小势力探险者"] = new Enemy({
        name: "Minor Faction Adventurer",
        description: "He's too poor to buy recovery items. Fortunately, he has an ancestral secret technique that lets him drain an enemy's power as life force.",
        xp_value: 1597, 
        rank: 1518,
        image: "image/enemy/E1518.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3 +</b></span>",
        size: "small",
        spec: [24,25],
        tags: [],
        stats: {health: 1, attack:15000, agility: 7800, attack_speed: 1.2, defense: 6500}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.03},
            {item_name: "高级绿宝石", chance:0.01},
            {item_name: "大地级魂魄", chance:1.00},
            //应为89X
        ],
    });
    enemy_templates["踏地荒兽"] = new Enemy({
        name: "Earth-Treading Wild Beast",
        description: "Enormous! Delicious! Even Neko is drooling!",
        xp_value: 1597, 
        rank: 1519,
        image: "image/enemy/E1519.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 25000, attack:9000, agility: 8400, attack_speed: 1.2, defense: 5000}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.03},
            {item_name: "高级绿宝石", chance:0.01},
            {item_name: "地宫·荒兽肉块", chance:0.30},
            {item_name: "巨型眼球", chance:0.25},
            //应为89X
        ],
    });
    enemy_templates["扭曲菇菇"] = new Enemy({
        name: "Twisted Mushroom",
        description: "Red cap~ white stalk~ eat it and lie down together~ Wait, it's not even red..",
        xp_value: 1597, 
        rank: 1520,
        image: "image/enemy/E1520.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3 +</b></span>",
        size: "small",
        spec: [26],
        tags: [],
        stats: {health: 14000, attack:5500, agility: 8000, attack_speed: 1.2, defense: 6500}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.03},
            {item_name: "高级绿宝石", chance:0.01},
            {item_name: "流动凝胶", chance:0.10},
            {item_name: "霜炙皮草", chance:0.10},
            //应为89X
        ],
    });
    enemy_templates["温热飞蛾"] = new Enemy({
        name: "Warm Moth",
        description: "Appears to be a super-evolved form of the Glowing Moth. It's so hot it's glowing red!",
        xp_value: 1597, 
        rank: 1521,
        image: "image/enemy/E1521.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3 +</b></span>",
        size: "small",
        spec: [22,27],
        tags: [],
        stats: {health: 14000, attack:5500, agility: 8000, attack_speed: 1.2, defense: 6500}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.03},
            {item_name: "高级绿宝石", chance:0.01},
            {item_name: "霜炙皮草", chance:0.22},
            //应为89X
        ],
    });
    enemy_templates["苍白之触"] = new Enemy({
        name: "Pallid Touch",
        description: "It absorbed the essence of many wild beasts and adventurers... but all those attributes clashed, and it lost every skill.",
        xp_value: 1597, 
        rank: 1522,
        image: "image/enemy/E1522.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 6000, attack:13000, agility: 9000, attack_speed: 1.2, defense: 7200}, 
        loot_list: [
            {item_name: "高级红宝石", chance:0.03},
            {item_name: "高级绿宝石", chance:0.01},
            {item_name: "流动凝胶", chance:0.12},
            {item_name: "黑色刀币", chance:0.06},
            //应为89X
        ],
    });
    enemy_templates["燕岗城守卫"] = new Enemy({
        name: "Yangang City Guard",
        description: "Tough, and packs a lot of health. Looks pretty powerful... but toughness fears the elder sister!",
        xp_value: 2584, 
        rank: 1523,
        image: "image/enemy/E1523.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 32, attack:11111, agility: 10081, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "黑色刀币", chance:0.16},
            //应为160X
        ],
    });

    // 第二幕！！！
    enemy_templates["灵能菇菇"] = new Enemy({
        name: "Psionic Mushroom",
        description: "A mushroom-type wild beast that habitually uses weakening tricks. Works pretty well!",
        xp_value: 2584, 
        rank: 2101,
        image: "image/enemy/E2101.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 36000, attack:13600, agility: 8000, attack_speed: 1.0, defense: 6400}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "大地级魂魄", chance:0.5},
            {item_name: "流动凝胶", chance:0.24},
            //应为160X
        ],
    });
    enemy_templates["妖灵飞蛾"] = new Enemy({
        name: "Specter Moth",
        description: "A light green moth from the Wild Beast Forest. Contrary to popular belief, green does not mean poisonous.",
        xp_value: 2584, 
        rank: 2102,
        image: "image/enemy/E2102.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 16000, attack:14000, agility: 8400, attack_speed: 1.3, defense: 7000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "荒兽精华", chance:0.08},
            
            {item_name: "大地级魂魄", chance:0.5},
            //应为160X
        ],
    });
    enemy_templates["飞叶级魔法师"] = new Enemy({
        name: "Soaring Leaf Rank Mage",
        description: "A Novice Mage that broke free of all restraints and became more than twice as powerful.",
        xp_value: 2584, 
        rank: 2103,
        image: "image/enemy/E2103.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 23000, attack:8000, agility: 8000, attack_speed: 1.3, defense: 8000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "黑色刀币", chance:0.08},
            {item_name: "A4·能量核心", chance:0.08},
            //应为160X
        ],
    });
    enemy_templates["血洛箭手"] = new Enemy({
        name: "Xuelo Archer",
        description: "The damage from its arrows is a bit underwhelming, but its melee is way too strong...",
        xp_value: 2584, 
        rank: 2104,
        image: "image/enemy/E2104.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [29],
        spec_value:{29:1000},
        tags: [],
        stats: {health: 9900, attack:70000, agility: 9000, attack_speed: 1.0, defense: 7000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "黑色刀币", chance:0.03},
            {item_name: "甲壳碎片", chance:0.10},
            //应为160X
        ],
    });
    enemy_templates["有角一族"] = new Enemy({
        name: "Horned Tribe",
        description: "A wild beast that seems far stronger than the others nearby. Its charging horns let it deal damage in two hits!",
        xp_value: 4181, 
        rank: 2105,
        image: "image/enemy/E2105.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4 +</b></span>",
        size: "small",
        spec: [10],
        tags: [],
        stats: {health: 105000, attack:25000, agility: 12800, attack_speed: 1.1, defense: 10000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.05},
            {item_name: "极品黄宝石", chance:0.02},
            {item_name: "甲壳碎片", chance:0.10},
            {item_name: "荒兽精华", chance:0.10},
            //应为280X
        ],
    });
    enemy_templates["噬血术傀儡"] = new Enemy({
        name: "Blood-Devouring Golem",
        description: "Still steaming! The Dungeon Rancher is still steaming! (Note: basic attack multipliers deal extra damage to armored enemies)",
        xp_value: 2584, 
        rank: 2106,
        image: "image/enemy/E2106.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 15, attack:16000, agility: 10000, attack_speed: 1.1, defense: 0}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "A4·能量核心", chance:0.18},
            //应为160X
        ],
    });
    enemy_templates["司雍世界行者"] = new Enemy({
        name: "Siyong World Wanderer",
        description: "Surprisingly, people from other domains have also come to the Wild Beast Forest for training. What a popular place.",
        xp_value: 2584, 
        rank: 2107,
        image: "image/enemy/E2107.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 55000, attack:14000, agility: 10500, attack_speed: 1.2, defense: 9000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "黑色刀币", chance:0.04},
            {item_name: "甲壳碎片", chance:0.08},
            
            //应为160X
        ],
    });
    enemy_templates["密林大鸟"] = new Enemy({
        name: "Deep Forest Giant Bird",
        description: "A Cave Flying Bird that evolved after crawling out of the Dungeon. The pathfinding system has been repaired!",
        xp_value: 2584, 
        rank: 2108,
        image: "image/enemy/E2108.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [6],
        tags: [],
        stats: {health: 72000, attack:17000, agility: 11000, attack_speed: 1.3, defense: 3000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "森林·荒兽肉块", chance:0.10},
            {item_name: "大地级魂魄", chance:0.5},
            
            //应为160X
        ],
    });
    enemy_templates["地龙幼崽"] = new Enemy({
        name: "Earth Dragon Hatchling",
        description: "An Earth Dragon hatchling with fairly pure bloodline. Compared to this one, the one inside Yangang City is at best a big snake!",
        xp_value: 2584, 
        rank: 2109,
        image: "image/enemy/E2109.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 45000, attack:19000, agility: 11000, attack_speed: 1.1, defense: 11000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.015},
            {item_name: "森林·荒兽肉块", chance:0.06},
            {item_name: "荒兽精华", chance:0.06},
            //应为160X
        ],
    });
    enemy_templates["人立茸茸"] = new Enemy({
        name: "Upright Fluffy",
        description: "The Budding Green Fluffy's evolution path stalled at the third tier of the Earth Rank. So it resolutely decided to grow arms and legs...",
        xp_value: 4181, 
        rank: 2110,
        image: "image/enemy/E2110.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4 +</b></span>",
        size: "small",
        spec: [26],
        tags: [],
        stats: {health: 37000, attack:9100, agility: 11500, attack_speed: 1.2, defense: 10900}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.05},
            {item_name: "极品黄宝石", chance:0.02},
            {item_name: "流动凝胶", chance:0.20},
            {item_name: "A4·能量核心", chance:0.20},
            
            //应为280X
        ],
    });
    enemy_templates["草木蜘蛛"] = new Enemy({
        name: "Woodland Spider",
        description: "A spider that can recover health during battle. Without the turn-doubling restriction, it's even more troublesome.",
        xp_value: 4181, 
        rank: 2111,
        image: "image/enemy/E2111.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4 +</b></span>",
        size: "small",
        spec: [30,31],
        spec_value: {30:0.5},
        tags: [],
        stats: {health: 120000, attack:18500, agility: 12000, attack_speed: 0.9, defense: 3300}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.05},
            {item_name: "极品黄宝石", chance:0.02},
            {item_name: "荒兽精华", chance:0.15},
            {item_name: "大地级魂魄", chance:0.50},
            
            //应为280X
        ],
    });
    enemy_templates["持盾荒兽"] = new Enemy({
        name: "Shield-Bearing Wild Beast",
        description: "Wild beasts on the Xuelo Continent aren't like monsters on Earth — they usually don't gain full intelligence until the Sky Rank. This one... maybe it mutated?",
        xp_value: 4181, 
        rank: 2112,
        image: "image/enemy/E2112.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 15000, attack:28000, agility: 12500, attack_speed: 1.2, defense: 14000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.05},
            {item_name: "极品黄宝石", chance:0.02},
            {item_name: "甲壳碎片", chance:0.20},
            //应为280X
        ],
    });
    enemy_templates["芊叶蝠"] = new Enemy({
        name: "Qianye Bat",
        description: "Qianye - Yqian - Qianye... wordplay jokes are so last season!",
        xp_value: 4181, 
        rank: 2113,
        image: "image/enemy/E2113.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 60000, attack:33000, agility: 13500, attack_speed: 1.2, defense: 11000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.05},
            {item_name: "极品黄宝石", chance:0.02},
            {item_name: "荒兽精华", chance:0.10},
            {item_name: "A4·能量核心", chance:0.15},
            
            //应为280X
        ],
    });
    enemy_templates["深林妖偶"] = new Enemy({
        name: "Deep Forest Puppet",
        description: "A puppet that escaped the Dungeon in the same batch as the Cave Flying Bird and the Novice Mage. Sadly, it still clings to its restraint ability.",
        xp_value: 4181, 
        rank: 2114,
        image: "image/enemy/E2114.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4 +</b></span>",
        size: "small",
        spec: [5],
        tags: [],
        stats: {health: 80000, attack:30000, agility: 12500, attack_speed: 1.2, defense: 9000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.05},
            {item_name: "极品黄宝石", chance:0.02},
            {item_name: "流动凝胶", chance:0.50},
            {item_name: "甲壳碎片", chance:0.20},
            //应为280X
        ],
    });
    enemy_templates["银杖茸茸"] = new Enemy({
        name: "Silver Staff Fluffy",
        description: "A Fluffy that chose to study magic when faced with the fourth-tier bottleneck. But the magic is just way too weak!",
        xp_value: 4181, 
        rank: 2115,
        image: "image/enemy/E2115.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 4 +</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 25000, attack:4000, agility: 13500, attack_speed: 1.2, defense: 16000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.05},
            {item_name: "极品黄宝石", chance:0.02},
            {item_name: "A4·能量核心", chance:0.30},
            {item_name: "甲壳碎片", chance:0.05},
            //应为280X
        ],
    });
    enemy_templates["小门派执事"] = new Enemy({
        name: "Minor Sect Steward",
        description: "Were the remnants of the Blood Kill Hall really wiped out...? Why does this steward look like a wild beast?",
        xp_value: 7575, 
        rank: 2116,
        image: "image/enemy/E2116.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [5,7],
        tags: [],
        stats: {health: 135000, attack:49000, agility: 14500, attack_speed: 1.2, defense: 7500}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.02},
            {item_name: "极品黄宝石", chance:0.05},
            {item_name: "黑色刀币", chance:0.40},
            {item_name: "大地级魂魄", chance:1.0},
            
            //应为500X
        ],
    });
    enemy_templates["哥布林战士"] = new Enemy({
        name: "Goblin Warrior",
        description: "A goblin with remarkably thick hide and tough flesh. Would be even better if it weren't so easy to hit.",
        xp_value: 7575, 
        rank: 2117,
        image: "image/enemy/E2117.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 180000, attack:32000, agility: 10500, attack_speed: 1.2, defense: 10000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.02},
            {item_name: "极品黄宝石", chance:0.05},
            {item_name: "森林·荒兽肉块", chance:0.40},
            {item_name: "甲壳碎片", chance:0.10},
            //应为500X
        ],
    });
    enemy_templates["刺猬精"] = new Enemy({
        name: "Hedgehog Fiend",
        description: "At least it doesn't have thorns damage. Just looking at it makes your hands feel prickly.",
        xp_value: 7575, 
        rank: 2118,
        image: "image/enemy/E2118.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [20],
        tags: [],
        stats: {health: 72000, attack:20000, agility: 15000, attack_speed: 1.2, defense: 16000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.02},
            {item_name: "极品黄宝石", chance:0.05},
            {item_name: "甲壳碎片", chance:0.40},
            //应为500X
        ],
    });
    enemy_templates["毒枭蝎"] = new Enemy({
        name: "Venom Lord Scorpion",
        description: "The normal approach would be to use a pickaxe to go around it... unfortunately, a pickaxe can't break forest terrain in an RPG.",
        xp_value: 7575, 
        rank: 2119,
        image: "image/enemy/E2119.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [16,22],
        tags: [],
        stats: {health: 216000, attack:36000, agility: 15000, attack_speed: 1.2, defense: 15000}, 
        loot_list: [
            {item_name: "高级绿宝石", chance:0.02},
            {item_name: "极品黄宝石", chance:0.05},
            {item_name: "甲壳碎片", chance:0.20},
            {item_name: "荒兽精华", chance:0.20},
            //应为500X
        ],
    });
//2-2
    enemy_templates["百家近卫"] = new Enemy({
        name: "Hundred Clans Guard",
        description: "The relentless Bai Fang left many Hundred Clans spies along the riverside. But they have no will to fight — who risks their life for 3000X a month?",
        xp_value: 7575, 
        rank: 2201,
        image: "image/enemy/E2201.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [3],
        tags: [],
        stats: {health: 200000, attack:44000, agility: 24000, attack_speed: 1.2, defense: 22000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.05},
            {item_name: "极品蓝宝石", chance:0.01},
            {item_name: "甲壳碎片", chance:0.40},
            //应为500X
        ],
    });
    enemy_templates["怨灵船夫"] = new Enemy({
        name: "Wraith Ferryman",
        description: "Setting everything else aside — looking like that, who would dare get on your boat?!",
        xp_value: 7575, 
        rank: 2202,
        image: "image/enemy/E2202.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [19],
        tags: [],
        stats: {health: 250000, attack:40000, agility: 22000, attack_speed: 1.2, defense: 16000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.05},
            {item_name: "极品蓝宝石", chance:0.01},
            {item_name: "A4·能量核心", chance:0.50},
            //应为500X
        ],
    });
    enemy_templates["旱魃龟"] = new Enemy({
        name: "Drought Demon Turtle",
        description: "In one timeline, it burrowed into the upper Dungeon and conspired with the Floral Spirit Array, making Neko's life miserable. Fortunately, here it simply stays put beside the river.",
        xp_value: 7575, 
        rank: 2203,
        image: "image/enemy/E2203.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 10, attack:45000, agility: 20000, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.05},
            {item_name: "极品蓝宝石", chance:0.01},
            {item_name: "甲壳碎片", chance:0.20},
            {item_name: "水溶精华", chance:0.05},
            //应为500X
        ],
    });
    enemy_templates["复苏骸骨"] = new Enemy({
        name: "Revived Skeleton",
        description: "Spirit-Gathering~ Soul-Gathering~ Entwined~ Revived. The Xuelo Continent has so much ambient energy, even bones can become powerful!",
        xp_value: 10496, 
        rank: 2204,
        image: "image/enemy/E2204.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [24,25],
        tags: [],
        stats: {health: 100000, attack:61000, agility: 32000, attack_speed: 1.2, defense: 19000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.03},
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "水溶精华", chance:0.10},
            {item_name: "荒兽精华", chance:0.30},
            //应为900X
        ],
    });
    enemy_templates["旅行魔术师"] = new Enemy({
        name: "Traveling Magician",
        description: "Performing shows everywhere pays far better than weeding in the Dungeon! With a heavenly sword, who needs a lousy skill like Formation Slash?",
        xp_value: 10496, 
        rank: 2205,
        image: "image/enemy/E2205.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [20],
        tags: [],
        stats: {health: 100000, attack:33000, agility: 32000, attack_speed: 1.0, defense: 12000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.03},
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "A4·能量核心", chance:0.50},
            {item_name: "活化柳木", chance:0.20},
            //应为900X
        ],
    });
    enemy_templates["水溶茸茸"] = new Enemy({
        name: "Water-Dissolving Fluffy",
        description: "An aura-type Fluffy that seems to have taken a wrong turn. Its buff effect is only half that of the Spirit Vine Fluffy. Its only distinguishing feature is that it can lurk in water, making it hard to catch.",
        xp_value: 10496, 
        rank: 2206,
        image: "image/enemy/E2206.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [11],
        tags: [],
        stats: {health: 150000, attack:45000, agility: 36000, attack_speed: 1.2, defense: 30000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.03},
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "水溶精华", chance:0.20},
            //应为900X
        ],
    });
    enemy_templates["飞龙幼崽"] = new Enemy({
        name: "Wyvern Hatchling",
        description: "Compared to the Earth Dragon Hatchling, it additionally has the ability to breathe fire in the air. Before the Sky Rank, flight is the ultimate symbol of power!",
        xp_value: 10496, 
        rank: 2207,
        image: "image/enemy/E2207.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [22],
        tags: [],
        stats: {health: 90000, attack:70000, agility: 36000, attack_speed: 1.2, defense: 25000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.03},
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "森林·荒兽肉块", chance:0.50},
            {item_name: "A4·能量核心", chance:0.50},
            //应为900X
        ],
    });
    enemy_templates["鲜红八爪鱼"] = new Enemy({
        name: "Crimson Octopus",
        description: "Why is there an octopus on land... After crawling up, its movements are clumsy, it can't combo, and it's not fast either. Best to go back to the river.",
        xp_value: 10496, 
        rank: 2208,
        image: "image/enemy/E2208.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 81000, attack:80000, agility: 24000, attack_speed: 0.9, defense: 22500}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.03},
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "荒兽精华", chance:0.30},
            {item_name: "水溶精华", chance:0.10},
            //应为900X
        ],
    });
    enemy_templates["商船水手"] = new Enemy({
        name: "Merchant Ship Sailor",
        description: "Every seasoned sailor by the river has a few tricks up their sleeve. Zhuge Repeating Crossbow, engage... though it only fires three bolts.",
        xp_value: 10496, 
        rank: 2209,
        image: "image/enemy/E2209.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [4],
        tags: [],
        stats: {health: 120000, attack:81000, agility: 36000, attack_speed: 1.2, defense: 27000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.03},
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "活化柳木", chance:0.20},
            {item_name: "一捆黑币", chance:0.04},
            //应为900X
        ],
    });
    enemy_templates["深水恐怖"] = new Enemy({
        name: "Deep Water Terror",
        description: "Oh no! It's the Grand Illusion! Quick, use the Aqua Heart Shield!... Oh, it's not that one. Just a measly 10000 Domain~",
        xp_value: 10496, 
        rank: 2210,
        image: "image/enemy/E2210.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [35],
        spec_value:{35:10000},
        tags: [],
        stats: {health: 140000, attack:66500, agility: 40000, attack_speed: 1.2, defense: 33500}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:0.03},
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "A4·能量核心", chance:0.50},
            {item_name: "水溶精华", chance:0.10},
            //应为900X
        ],
    });
    enemy_templates["礁石灵"] = new Enemy({
        name: "Reef Spirit",
        description: "So evil — an armored enemy with base defense... For that reason, the 0.1% magic attack was removed!",
        xp_value: 17711, 
        rank: 2211,
        image: "image/enemy/E2211.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 20, attack:88000, agility: 54000, attack_speed: 1.0, defense: 55000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "水溶精华", chance:0.15},
            {item_name: "甲壳碎片", chance:1.00},
            //应为1.6Z
        ],
    });
    enemy_templates["火烧云"] = new Enemy({
        name: "Burning Cloud",
        description: "A cloud-type monster that grins with malicious intent. Its attack capability is astonishing.",
        xp_value: 17711, 
        rank: 2212,
        image: "image/enemy/E2212.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [33],
        spec_value:{33:6},
        tags: [],
        stats: {health: 220000, attack:94000, agility: 50000, attack_speed: 0.8, defense: 45000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "荒兽精华", chance:0.50},
            {item_name: "A4·能量核心", chance:0.75},
            
            //应为1.6Z
        ],
    });
    enemy_templates["行脚商人"] = new Enemy({
        name: "Traveling Merchant",
        description: "Seems to be the leader of those sailors from before. He's also opened a shop nearby... worth a visit~",
        xp_value: 17711, 
        rank: 2213,
        image: "image/enemy/E2213.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 440000, attack:110000, agility: 54000, attack_speed: 1.2, defense: 45000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "活化柳木", chance:0.30},
            {item_name: "一捆黑币", chance:0.09},
            //应为1.6Z
        ],
    });
    enemy_templates["马里奥菇菇"] = new Enemy({
        name: "Mario Mushroom",
        description: "Doesn't look as strong as the ones before... wait a moment? How much debuff does it stack?",
        xp_value: 17711, 
        rank: 2214,
        image: "image/enemy/E2214.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [8],
        spec_value:{8:50},
        tags: [],
        stats: {health: 240000, attack:135000, agility: 36000, attack_speed: 1.2, defense: 20000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "水溶精华", chance:0.32},
            //应为1.6Z
        ],
    });
    enemy_templates["清野江盗匪"] = new Enemy({
        name: "Qingye River Bandit",
        description: "Years of picking on the weak have left it far less powerful than wild beasts, monsters, or humans of the same rank. Still, it can push around fifth-tier sailors.",
        xp_value: 17711, 
        rank: 2215,
        image: "image/enemy/E2215.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [26],
        tags: [],
        stats: {health: 88000, attack:90000, agility: 48000, attack_speed: 1.2, defense: 30000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "甲壳碎片", chance:0.80},
            {item_name: "黑色刀币", chance:0.60},
            //应为1.6Z
        ],
    });
    enemy_templates["极冰火"] = new Enemy({
        name: "Extreme Ice Flame",
        description: "A monster that appears to have inverted a self-destruct spell. If the HP exchange ratio exceeds 4:1, the single HP left after self-destruction is not a bad way to scavenge loot.",
        xp_value: 17711, 
        rank: 2216,
        image: "image/enemy/E2216.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [36],
        tags: [],
        stats: {health: 810000, attack:108000, agility: 48000, attack_speed: 1.2, defense: 36000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "水溶精华", chance:0.20},
            {item_name: "荒兽精华", chance:0.30},
            //应为1.6Z
        ],
    });
    enemy_templates["清野江窃贼"] = new Enemy({
        name: "Qingye River Thief",
        description: "The ships he steals are worth far more than the ones bandits rob. Through years of practice, he has honed an incredibly agile fighting style!",
        xp_value: 17711, 
        rank: 2217,
        image: "image/enemy/E2217.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 250000, attack:105000, agility: 72000, attack_speed: 1.3, defense: 21000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "活化柳木", chance:0.30},
            {item_name: "A4·能量核心", chance:0.75},
            //应为1.6Z
        ],
    });

    //2-3
    
    enemy_templates["大门派杂役"] = new Enemy({
        name: "Major Sect Handyman",
        description: "Why would the Na Family's secret realm be open to other sects... Perhaps the Na Family disciples aren't enough to explore such a vast realm?",
        xp_value: 17711, 
        rank: 2301,
        image: "image/enemy/E2301.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [32,6],
        spec_value:{},
        tags: [],
        stats: {health: 390000, attack:125000, agility: 60000, attack_speed: 1.2, defense: 15000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "A4·能量核心", chance:0.40},
            {item_name: "秘境芦苇", chance:0.05},
            //1.6Z
        ],
    });
    enemy_templates["燕岗高等散修"] = new Enemy({
        name: "Yangang High-Rank Rogue Cultivator",
        description: "Even rogue cultivators showed up! Seems the realm's opening is some kind of once-every-half-year grand event...",
        xp_value: 17711, 
        rank: 2302,
        image: "image/enemy/E2302.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 370000, attack:124000, agility: 64000, attack_speed: 1.2, defense: 54000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.05},
            {item_name: "极品红宝石", chance:0.02},
            {item_name: "秘境芦苇", chance:0.07},
            //1.6Z
        ],
    });
    enemy_templates["高歌骸骨"] = new Enemy({
        name: "Singing Skeleton",
        description: "The next evolutionary stage of the skeleton after Revived. Rather than the brute approach of dual-wielding, it chose to equip shield and armor.",
        xp_value: 28657, 
        rank: 2303,
        image: "image/enemy/E2303.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 225000, attack:155000, agility: 72000, attack_speed: 1.2, defense: 60000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "甲壳碎片", chance:0.80},
            {item_name: "浅蓝晶粉", chance:0.04},
            //2.8Z
        ],
    });
    enemy_templates["微花灵阵"] = new Enemy({
        name: "Floral Spirit Array",
        description: "A mechanism inside the secret realm that enhances the power of wild beasts and monsters. It has no attack capability, but can only be shattered once your power reaches a certain threshold. (Or magic attack)",
        xp_value: 28657, 
        rank: 2304,
        image: "image/enemy/E2304.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 1, attack:1, agility: 1, attack_speed: 0.1, defense: 100000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "浅蓝晶粉", chance:0.09},
            //2.8Z
        ],
    });
     enemy_templates["灵慧石人"] = new Enemy({
        name: "Spirit-Wise Stone Golem",
        description: "A red-eyed monster with reversal ability. Its HP is a bit fragile, but high defense compensates for that.",
        xp_value: 28657, 
        rank: 2305,
        image: "image/enemy/E2305.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [9],
        spec_value:{},
        tags: [],
        stats: {health: 75000, attack:150000, agility: 80000, attack_speed: 1.3, defense: 88000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "水溶精华", chance:0.3},
            {item_name: "秘境芦苇", chance:0.05},
            //2.8Z
        ],
    });
    enemy_templates["纳家探宝者"] = new Enemy({
        name: "Na Family Treasure Hunter",
        description: "Dang, it's a rival! Why does everyone else get to enter right at the level cap...",
        xp_value: 28657, 
        rank: 2306,
        image: "image/enemy/E2306.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [3],
        spec_value:{},
        tags: [],
        stats: {health: 150000, attack:141000, agility: 88000, attack_speed: 1.2, defense: 66000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "秘境芦苇", chance:0.05},
            {item_name: "浅蓝晶粉", chance:0.05},
            //2.8Z
        ],
    });
    enemy_templates["秘境蝎龙"] = new Enemy({
        name: "Secret Realm Scorpion Dragon",
        description: "Appears to be a hybrid of the Venom Lord Scorpion and the Earth Dragon. That night, they weren't drunk — it's just unbearably long to wait half a year for the realm to open again.",
        xp_value: 28657, 
        rank: 2307,
        image: "image/enemy/E2307.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 64000, attack:480000, agility: 96000, attack_speed: 1.5, defense: 80000}, 
        loot_list: [
            {item_name: "极品蓝宝石", chance:0.03},
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "甲壳碎片", chance:0.5},
            {item_name: "A4·能量核心", chance:0.5},
            {item_name: "浅蓝晶粉", chance:0.05},
            //2.8Z
        ],
    });
    enemy_templates["荒兽法兵"] = new Enemy({
        name: "Wild Beast Mage Soldier",
        description: "A powerful magic-wielding wild beast. Its endless vitality combined with Scattered Blossom mastery makes it exceptionally troublesome.",
        xp_value: 28657, 
        rank: 2308,
        image: "image/enemy/E2308.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [19,37],
        spec_value:{},
        tags: [],
        stats: {health: 1090000, attack:160000, agility: 91600, attack_speed: 1.2, defense: 50000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "水溶精华", chance:0.2},
            {item_name: "浅蓝晶粉", chance:0.09},
            //2.8Z
        ],
    });
    enemy_templates["巨人先锋"] = new Enemy({
        name: "Giant Vanguard",
        description: "185,000 attack, 20-hit combo, 40% aura... The depths of the secret realm are destined to be full of hardship.",
        xp_value: 28657, 
        rank: 2309,
        image: "image/enemy/E2309.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [16],
        spec_value:{},
        tags: [],
        stats: {health: 327000, attack:185000, agility: 108000, attack_speed: 0.8, defense: 77000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "秘境芦苇", chance:0.15},
            //2.8Z
        ],
    });
    //2-4
    
    enemy_templates["威武武士"] = new Enemy({
        name: "Majestic Warrior",
        description: "A luckless enemy exiled to 2-2 because of its poor defense. Remember to go back for the fly... the Flawless Green Gem!",
        xp_value: 46368,  
        rank: 2401,
        image: "image/enemy/E2401.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 750000, attack:370000, agility: 150000, attack_speed: 1.2, defense: 30000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "蓝金碎片", chance:0.05},
            {item_name: "秘境芦苇", chance:0.05},
            //5.0Z
        ],
    });
    enemy_templates["七阶卫戍"] = new Enemy({
        name: "Seventh-Tier Garrison",
        description: "Guardian of the Boundary Lake. However, just as the patriarch feared, adventurers have swarmed in.",
        xp_value: 46368, 
        rank: 2402,
        image: "image/enemy/E2402.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 390000, attack:260000, agility: 160000, attack_speed: 1.2, defense: 130000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "A7·能量核心", chance:0.08},
            //5.0Z
        ],
    });
    enemy_templates["秘境帕芙之灵"] = new Enemy({
        name: "Secret Realm Paf Spirit",
        description: "A \"Spirit\" that naturally grew within the Boundary Lake. After accumulating energy for years, it has reached the seventh tier of the Earth Rank.",
        xp_value: 46368, 
        rank: 2403,
        image: "image/enemy/E2403.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [0],
        spec_value:{},
        tags: [],
        stats: {health: 280000, attack:140000, agility: 168000, attack_speed: 1.2, defense: 140000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "A7·能量核心", chance:0.08},
            //5.0Z
        ],
    });
    enemy_templates["秘境猬精"] = new Enemy({
        name: "Secret Realm Hedgehog Fiend",
        description: "A Hedgehog Fiend that became translucent from preying on Spirits. It ran all the way from the Wild Beast Forest — quite the journey.",
        xp_value: 46368, 
        rank: 2404,
        image: "image/enemy/E2404.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [20],
        spec_value:{},
        tags: [],
        stats: {health: 600000, attack:200000, agility: 152000, attack_speed: 1.2, defense: 90000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "浅蓝晶粉", chance:0.07},
            {item_name: "透明水晶", chance:0.03},
            //5.0Z
        ],
    }); 
    enemy_templates["秘境心火精灵"] = new Enemy({
        name: "Secret Realm Heart Flame Sprite",
        description: "Actually, the one from before was the strongest of this tribe. All the others were cast into the Boundary Lake as exiles...",
        xp_value: 46368, 
        rank: 2405,
        image: "image/enemy/E2405.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [27,13],
        spec_value:{},
        tags: [],
        stats: {health: 320000, attack:280000, agility: 144000, attack_speed: 1.2, defense: 120000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "秘境芦苇", chance:0.10},
            {item_name: "透明水晶", chance:0.03},
            //5.0Z
        ],
    });
    enemy_templates["纳家冰雪亲卫"] = new Enemy({
        name: "Na Family Ice and Snow Royal Guard",
        description: "A fairy guard that has obtained the power of [9]. If you don't deal with it quickly, there will be big trouble.",
        xp_value: 46368, 
        rank: 2406,
        image: "image/enemy/E2406.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [38],
        spec_value:{},
        tags: [],
        stats: {health: 990000, attack:350000, agility: 180000, attack_speed: 1.6, defense: 75000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "蓝金碎片", chance:0.05},
            {item_name: "A7·能量核心", chance:0.03},
            //5.0Z
        ],
    });
    enemy_templates["有甲有角族"] = new Enemy({
        name: "Armored Horned Tribe",
        description: "Why did the Horned Tribe and the Hundred Clans guards get drunk too... People can't — or at least shouldn't!",
        xp_value: 46368, 
        rank: 2407,
        image: "image/enemy/E2407.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [38],
        spec_value:{},
        tags: [],
        stats: {health: 520000, attack:280000, agility: 180000, attack_speed: 1.2, defense: 150000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "蓝金碎片", chance:0.07},
            //5.0Z
        ],
    });
    enemy_templates["水晶傀儡"] = new Enemy({
        name: "Crystal Golem",
        description: "A form where the secret realm's \"Spirit\" possesses a rock. Slightly harder than the Reef Spirit.",
        xp_value: 46368, 
        rank: 2408,
        image: "image/enemy/E2408.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [1],
        spec_value:{},
        tags: [],
        stats: {health: 30, attack:250000, agility: 160000, attack_speed: 1.2, defense: 180000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "透明水晶", chance:0.06},
            //5.0Z
        ],
    });
    enemy_templates["原力刀客"] = new Enemy({
        name: "Force Swordsman",
        description: "A swordsman who wields ordinary weapons as if they were psychic weapons. Known in the martial world as the 14th reserve member of the Thirteen Axes.",
        xp_value: 46368, 
        rank: 2409,
        image: "image/enemy/E2409.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [10],
        spec_value:{},
        tags: [],
        stats: {health: 270000, attack:1350000, agility: 200000, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "蓝金碎片", chance:0.07},
            //5.0Z
        ],
    });
     enemy_templates["秘境胖胖鸟"] = new Enemy({
        name: "Secret Realm Chubby Bird",
        description: "You really can't blame it for learning Restraint. When everyone nearby is a burst-attack player, it's simply too profitable...",
        xp_value: 46368, 
        rank: 2410,
        image: "image/enemy/E2410.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [5],
        spec_value:{},
        tags: [],
        stats: {health: 720000, attack:360000, agility: 210000, attack_speed: 1.2, defense: 180000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "结界湖血肉", chance:0.05},
            //5.0Z
        ],
    });
    enemy_templates["人立金茸茸"] = new Enemy({
        name: "Upright Gold Fluffy",
        description: "A Fluffy that switched evolution paths halfway through. The end of this road is the second tier of the Sky Rank, but the secret realm's energy is already running thin.",
        xp_value: 46368, 
        rank: 2411,
        image: "image/enemy/E2411.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [26],
        spec_value:{},
        tags: [],
        stats: {health: 700000, attack:220000, agility: 220000, attack_speed: 1.2, defense: 120000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.05},
            {item_name: "极品绿宝石", chance:0.02},
            {item_name: "A7·能量核心", chance:0.08},
            //5.0Z
        ],
    });
    enemy_templates["喵咕咕哩"] = new Enemy({
        name: "Miaoguguli",
        description: "A Slime variant that lacks base stats but can deal tons of damage through its spiritual body. (Not quite that many tons though)",
        xp_value: 75025, 
        rank: 2412,
        image: "image/enemy/E2412.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [21],
        spec_value:{21:360000},
        tags: [],
        stats: {health: 2400000, attack:1, agility: 240000, attack_speed: 1.2, defense: 1}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "A7·能量核心", chance:0.08},
            {item_name: "结界湖血肉", chance:0.04},
            //9.0Z
        ],
    });
    enemy_templates["秘境滋生魔"] = new Enemy({
        name: "Secret Realm Proliferation Fiend",
        description: "The Temporal Seal one has arrived... its hide is so fragile! Basic attack multipliers really are a great thing.",
        xp_value: 75025, 
        rank: 2413,
        image: "image/enemy/E2413.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [12],
        spec_value:{},
        tags: [],
        stats: {health: 300000, attack:300000, agility: 240000, attack_speed: 1.2, defense: 200000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "A7·能量核心", chance:0.08},
            {item_name: "蓝金碎片", chance:0.06},
            //9.0Z
        ],
    });
    enemy_templates["蓝帽行者"] = new Enemy({
        name: "Blue Hat Wanderer",
        description: "A massive HP tank. Even Restraint can't curb its outrageous damage trades.",
        xp_value: 75025, 
        rank: 2414,
        image: "image/enemy/E2414.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [3,5],
        spec_value:{},
        tags: [],
        stats: {health: 15000000, attack:400000, agility: 250000, attack_speed: 1.2, defense: 40000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "A7·能量核心", chance:0.13},
            //9.0Z
        ],
    });
    enemy_templates["流云级魔法师"] = new Enemy({
        name: "Drifting Nimbus Rank Mage",
        description: "A mage in the secret realm. Not only did it skip learning Restraint, it learned combo attacks — right on the mark...",
        xp_value: 75025, 
        rank: 2415,
        image: "image/enemy/E2415.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [0,6],
        spec_value:{},
        tags: [],
        stats: {health: 256000, attack:80000, agility: 260000, attack_speed: 1.2, defense: 240000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "透明水晶", chance:0.12},
            //9.0Z
        ],
    });
    enemy_templates["威武异衣士"] = new Enemy({
        name: "Majestic Strange-Robed Warrior",
        description: "All it took was changing its outfit and it got this strong! So the green clothes and black-red shield from before were really that useless...",
        xp_value: 75025, 
        rank: 2416,
        image: "image/enemy/E2416.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 2200000, attack:560000, agility: 270000, attack_speed: 1.2, defense: 90000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "蓝金碎片", chance:0.05},
            {item_name: "蓝金锭", chance:0.015},
            //9.0Z
        ],
    });
    enemy_templates["雪魅蝠"] = new Enemy({
        name: "Snow Specter Bat",
        description: "Despite looking like a poison-type wild beast, it counter-intuitively has the ability to heal itself.",
        xp_value: 75025, 
        rank: 2417,
        image: "image/enemy/E2417.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [31],
        spec_value:{},
        tags: [],
        stats: {health: 650000, attack:420000, agility: 280000, attack_speed: 1.5, defense: 260000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "结界湖血肉", chance:0.02},
            {item_name: "A7·能量核心", chance:0.10},
            //9.0Z
        ],
    });
    enemy_templates["大眼八爪鱼"] = new Enemy({
        name: "Big-Eyed Octopus",
        description: "An exceptionally high-defense wild beast. No octopus so far seems to have an 8-hit combo... perhaps simultaneously empowering eight limbs requires too much energy.",
        xp_value: 75025, 
        rank: 2418,
        image: "image/enemy/E2418.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [10],
        spec_value:{},
        tags: [],
        stats: {health: 950000, attack:480000, agility: 300000, attack_speed: 1.2, defense: 300000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "结界湖血肉", chance:0.06},
            {item_name: "A7·能量核心", chance:0.04},
            //9.0Z
        ],
    });
    enemy_templates["废墟猎兵"] = new Enemy({
        name: "Ruin Hunter",
        description: "An ordinary ruins adventurer. The competition here has gotten so fierce that only late-stage Earth Rank cultivators can enter.",
        xp_value: 75025, 
        rank: 2501,
        image: "image/enemy/E2501.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [3],
        spec_value:{},
        tags: [],
        stats: {health: 1750000, attack:490000, agility: 330000, attack_speed: 1.4, defense: 290000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},{item_name: "废墟精华", chance:0.07},
            //9.0Z
        ],
    });
    enemy_templates["废墟菇灵"] = new Enemy({
        name: "Ruin Mushroom Spirit",
        description: "Appears to be a mushroom from Shenghuang City. It inherited the mushroom's trademark poison magic, yet it's surprisingly greedy?",
        xp_value: 75025, 
        rank: 2502,
        image: "image/enemy/E2502.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [8,18],
        spec_value:{8:10,18:2e9},
        tags: [],
        stats: {health: 900000, attack:600000, agility: 360000, attack_speed: 1.2, defense: 333333}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "废墟精华", chance:0.07},
            //9.0Z
        ],
    });
    enemy_templates["燕岗城探险者"] = new Enemy({
        name: "Yangang City Adventurer",
        description: "Hey, a fellow local~ Yangang City folk have no particular weakness. Unlike Shenghuang City residents who freeze when they see money, or Lanling City residents obsessed with gems.",
        xp_value: 75025, 
        rank: 2503,
        image: "image/enemy/E2503.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 3000000, attack:700000, agility: 360000, attack_speed: 1.2, defense: 140000}, 
        loot_list: [
            {item_name: "极品红宝石", chance:0.03},
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "绿色刀币", chance:0.01},
            //9.0Z
        ],
    });
    enemy_templates["声律城骸骨"] = new Enemy({
        name: "Shenglv City Skeleton",
        description: "Its bones have been tempered to the [Blue Jade] tier. You could pick them up and use them directly as entwining crystals!",
        xp_value: 121393, 
        rank: 2504,
        image: "image/enemy/E2504.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 6000000, attack:610000, agility: 400000, attack_speed: 1.2, defense: 265000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "透明水晶", chance:0.1},
            {item_name: "A7·能量核心", chance:0.1},
            //16Z
        ],
    });
    enemy_templates["声律城难民"] = new Enemy({
        name: "Shenglv City Refugee",
        description: "Has a decent set of mechanics, but has been starving for days and its HP is nearly depleted. The Otherworld Gate can't do much in this state.",
        xp_value: 121393, 
        rank: 2505,
        image: "image/enemy/E2505.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [19,15],
        spec_value:{},
        tags: [],
        stats: {health: 1280000, attack:570000, agility: 390600, attack_speed: 1.6, defense: 34000}, 
        loot_list: [
            {item_name: "绿色刀币", chance:0.01},
            {item_name: "废墟符文", chance:0.04},
            //16Z
        ],
    });
    enemy_templates["锈胎人"] = new Enemy({
        name: "Rust Golem",
        description: "Sad fact: summons don't drop gems or items, only experience.",
        xp_value: 121393, 
        rank: 2506,
        image: "image/enemy/E2506.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [41,33],
        spec_value:{33:4},
        tags: [],
        stats: {health: 9000000, attack:540000, agility: 480000, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "废墟精华", chance:0.07},
            {item_name: "A7·能量核心", chance:0.06},
            //16Z
        ],
    });
    enemy_templates["紫锈胎人"] = new Enemy({
        name: "Purple Rust Golem",
        description: "Ugh, a summon. How does something like this even have that skill...",
        xp_value: 121393, 
        rank: 2506.5,
        image: "image/enemy/E2506a.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [33],
        spec_value:{33:4},
        tags: [],
        stats: {health: 9000000, attack:540000, agility: 480000, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            //16Z
        ],
    });
    enemy_templates["双棱晶体"] = new Enemy({
        name: "Dual-Edge Crystal",
        description: "No matter how you look at it, it's a reskin of the Bipolar Bat. Red + Green is more striking than Red + Blue.",
        xp_value: 121393, 
        rank: 2507,
        image: "image/enemy/E2507.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 750000, attack:2500000, agility: 520000, attack_speed: 1.2, defense: 480000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "绿色刀币", chance:0.016},
            //16Z
        ],
    });
    enemy_templates["废墟恐怖"] = new Enemy({
        name: "Ruin Terror",
        description: "Finally, a Domain worth mentioning. If your attack only barely exceeds its defense, you'll take massive reflected damage...",
        xp_value: 121393, 
        rank: 2508,
        image: "image/enemy/E2508.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [35],
        spec_value:{35:1000000},
        tags: [],
        stats: {health: 2000000, attack:750000, agility: 560000, attack_speed: 1.2, defense: 500000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "废墟符文", chance:0.06},
            {item_name: "废墟精华", chance:0.07},
            //16Z
        ],
    });
    enemy_templates["兰陵城探险者"] = new Enemy({
        name: "Lanling City Adventurer",
        description: "Lanling City, also known as Blue Zero City. Since Neko RPG has no blue keys, this attribute was changed to fluctuate based on VP!",
        xp_value: 121393, 
        rank: 2509,
        image: "image/enemy/E2509.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [39],
        spec_value:{39:1500},
        tags: [],
        stats: {health: 3500000, attack:690000, agility: 520000, attack_speed: 1.2, defense: 410000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "废墟恢复药水", chance:0.01},
            //16Z
        ],
    });
    enemy_templates["猫茸茸"] = new Enemy({
        name: "Cat Fluffy",
        description: "Contrary to popular belief, it has no aura. It must be the Spirit Vine Fluffy and Water-Dissolving Fluffy that gave people the impression that \"all blue Fluffies are aura Fluffies\"!",
        xp_value: 121393, 
        rank: 2510,
        image: "image/enemy/E2510.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [37],
        spec_value:{},
        tags: [],
        stats: {health: 16000000, attack:720000, agility: 600000, attack_speed: 1.2, defense: 240000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "废墟精华", chance:0.04},
            {item_name: "A7·能量核心", chance:0.1},//16Z
        ],
    });
    enemy_templates["圣荒城探险者"] = new Enemy({
        name: "Shenghuang City Adventurer",
        description: "Shenghuang City, also known as the Frugal Wealth City. Legends say that even someone as powerful as Hao Huang, a Sky-Soaring Rank powerhouse, is utterly helpless when faced with enough money.",
        xp_value: 121393, 
        rank: 2511,
        image: "image/enemy/E2511.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [18],
        spec_value:{18:4e9},
        tags: [],
        stats: {health: 7200000, attack:880000, agility: 640000, attack_speed: 1.2, defense: 440000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "绿色刀币", chance:0.02},//16Z
        ],
    });
    enemy_templates["远古傀儡"] = new Enemy({
        name: "Ancient Golem",
        description: "When the D9 ship crashed, relics from the previous era came crawling out. Its peak was far beyond this, but it's nearly out of power now... only its defense remains formidable.",
        xp_value: 121393, 
        rank: 2512,
        image: "image/enemy/E2512.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 2340000, attack:900000, agility: 680000, attack_speed: 1.2, defense: 600000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "A7·能量核心", chance:0.17},//16Z
        ],
    });
    enemy_templates["血洛幽灵"] = new Enemy({
        name: "Xuelo Ghost",
        description: "Appears to be the early form of the Ruin Light Chaser. Before learning [Light Chasing], it was just an ordinary shadow-type wild beast.",
        xp_value: 121393, 
        rank: 2513,
        image: "image/enemy/E2513.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 1690000, attack:1270000, agility: 720000, attack_speed: 1.2, defense: 390000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.05},
            {item_name: "殿堂黄宝石", chance:0.02},
            {item_name: "绿色刀币", chance:0.02},//16Z
        ],
    });
    enemy_templates["废墟飞鸟"] = new Enemy({
        name: "Ruin Flying Bird",
        description: "Seriously... even the bird learned Hurricane! The stat inflation of special attributes speaks for itself.",
        xp_value: 196418, 
        rank: 2514,
        image: "image/enemy/E2514.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [16],
        spec_value:{},
        tags: [],
        stats: {health: 6000000, attack:1000000, agility: 760000, attack_speed: 1.2, defense: 500000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.03},
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "废墟精华", chance:0.20},//28Z
        ],
    });
    enemy_templates["兰陵城小队长"] = new Enemy({
        name: "Lanling City Squad Leader",
        description: "It might be unable to damage you due to too much VP, but if you can't damage it either, that damage reduction seems a bit pointless.",
        xp_value: 196418, 
        rank: 2515,
        image: "image/enemy/E2515.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [39],
        spec_value:{39:5000},
        tags: [],
        stats: {health: 6500000, attack:990000, agility: 800000, attack_speed: 1.2, defense: 710000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.03},
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "废墟狂暴药水", chance:0.025},
            {item_name: "绿色刀币", chance:0.02},
            //28Z
        ],
    });
    enemy_templates["伏地精"] = new Enemy({
        name: "Ground Crawler Sprite",
        description: "A glass cannon-type wild beast. Fortunately, the life gate isn't on its back...",
        xp_value: 196418, 
        rank: 2516,
        image: "image/enemy/E2516.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [7],
        spec_value:{},
        tags: [],
        stats: {health: 4800000, attack:1200000, agility: 840000, attack_speed: 1.2, defense: 300000}, 
        loot_list: [
            {item_name: "极品绿宝石", chance:0.03},
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "废墟符文", chance:0.08},
            {item_name: "绿色刀币", chance:0.02},
            //28Z
        ],
    });

    //2-6


    enemy_templates["废墟虫卒"] = new Enemy({
        name: "Ruin Bug Soldier",
        description: "A well-balanced (not really) intelligent wild beast — a grunt on the suburban battlefield.",
        xp_value: 196418, 
        rank: 2601,
        image: "image/enemy/E2601.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 2500000, attack:1080000, agility: 800000, attack_speed: 1.2, defense: 690000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "战场·荒兽肉块", chance:0.07},
            //28Z
        ],
    });
    enemy_templates["战场亡魂"] = new Enemy({
        name: "Battlefield Vengeful Spirit",
        description: "Appears to be the spirit left behind by a fallen member of the Thirteen Axes. Unrivaled is out of the meta... Hurricane and Light Chasing are the mainstream now.",
        xp_value: 196418, 
        rank: 2602,
        image: "image/enemy/E2602.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [22],
        spec_value:{},
        tags: [],
        stats: {health: 1100000, attack:2100000, agility: 880000, attack_speed: 1.8, defense: 0}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "高能凝胶", chance:0.17},
            //28Z
        ],
    });
    enemy_templates["废墟追风者"] = new Enemy({
        name: "Ruin Wind Chaser",
        description: "Light element is quite scarce on the dark battlefield outside the city. The wind element mastery is slightly inferior, but it'll have to do.",
        xp_value: 196418, 
        rank: 2603,
        image: "image/enemy/E2603.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [16],
        spec_value:{},
        tags: [],
        stats: {health: 10200000, attack:1600000, agility: 960000, attack_speed: 1.2, defense: 520000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "废墟符文", chance:0.1},
            {item_name: "废墟精华", chance:0.1},
            //28Z
        ],
    });
    
    enemy_templates["古寒铁石精"] = new Enemy({
        name: "Ancient Cold Iron Stone Spirit",
        description: "In theory, an essence-grade metal is one full rank higher... but considering iron itself is low-tier, Iron Spirit won't surpass the A9 level.",
        xp_value: 196418, 
        rank: 2604,
        image: "image/enemy/E2604.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [1],
        spec_value:{},
        tags: [],
        stats: {health: 10, attack:1500000, agility: 1040000, attack_speed: 1.2, defense: 1000000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "铁锭", chance:20},
            {item_name: "精钢锭", chance:10},
            //28Z
        ],
    });
    
    enemy_templates["暗茸茸战士"] = new Enemy({
        name: "Dark Fluffy Warrior",
        description: "A Shadow Fluffy that fought its way through blood and fire. Powerful but lacking in staying power.",
        xp_value: 196418, 
        rank: 2605,
        image: "image/enemy/E2605.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 600000, attack:1440000, agility: 1040000, attack_speed: 1.2, defense: 960000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "高能凝胶", chance:0.10},
            {item_name: "废墟精华", chance:0.08},
            //28Z
        ],
    });

    
    enemy_templates["魔族潜行者"] = new Enemy({
        name: "Demon Clan Stalker",
        description: "Gotcha~ It appears twice as often as other enemies.",
        xp_value: 196418, 
        rank: 2606,
        image: "image/enemy/E2606.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 4480000, attack:1370000, agility: 1040000, attack_speed: 1.2, defense: 760000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "高能凝胶", chance:0.10},
            {item_name: "废墟精华", chance:0.20},
            //28Z
        ],
    });

    enemy_templates["圣荒城骑士"] = new Enemy({
        name: "Shenghuang City Knight",
        description: "Shenghuang City people never submit! Unless room and board are included!",
        xp_value: 196418, 
        rank: 2607,
        image: "image/enemy/E2607.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [18],
        spec_value:{18:8e9},
        tags: [],
        stats: {health: 3300000, attack:1360000, agility: 1100000, attack_speed: 1.2, defense: 1040000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "绿色刀币", chance:0.03},
            //28Z
        ],
    });
    enemy_templates["战场凶残暴徒"] = new Enemy({
        name: "Battlefield Vicious Brute",
        description: "Rather than calling it vicious, it relies on an absolute defense tactic — once it grabs a treasure, it refuses to let go.",
        xp_value: 196418, 
        rank: 2608,
        image: "image/enemy/E2608.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 1450000, attack:1530000, agility: 1200000, attack_speed: 1.2, defense: 1080000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "高能织料", chance:0.14},
            //28Z
        ],
    });
    enemy_templates["战场复苏骸骨"] = new Enemy({
        name: "Battlefield Revived Skeleton",
        description: "Unlike previous skeletons, it has only a skull left. Although it regained mobility through symbiosis with worms, the large amount of aura it leaks enrages the wild beasts around it.",
        xp_value: 196418, 
        rank: 2609,
        image: "image/enemy/E2609.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 1240000, attack:1700000, agility: 1200000, attack_speed: 1.2, defense: 800000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.05},
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "微花残片", chance:0.15},
            {item_name: "A7·能量核心", chance:0.2},
            //28Z
        ],
    });
    enemy_templates["探险者队长"] = new Enemy({
        name: "Adventurer Captain",
        description: "A squad leader from Yangang City. Has no special weakness, while possessing powerful formation mastery.",
        xp_value: 317811, 
        rank: 2610,
        image: "image/enemy/E2610.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [42],
        spec_value:{},
        tags: [],
        stats: {health: 11250000, attack:1690000, agility: 1200000, attack_speed: 1.2, defense: 800000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.03},
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "海绿锭", chance:0.06},
            //50Z
        ],
    });
    enemy_templates["废墟荒兽"] = new Enemy({
        name: "Ruin Wild Beast",
        description: "A powerful wild beast at the peak of the Earth Rank. Neko, who has been starving for days, finally has something to eat —.",
        xp_value: 317811, 
        rank: 2611,
        image: "image/enemy/E2611.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [3],
        spec_value:{},
        tags: [],
        stats: {health: 6250000, attack:1850000, agility: 1200000, attack_speed: 1.2, defense: 750000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.03},
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "战场·荒兽肉块", chance:0.10},
            //50Z
        ],
    });
    enemy_templates["哥布林盾兵"] = new Enemy({
        name: "Goblin Shield Soldier",
        description: "Why do you look just like the one in 2-1? Are you brothers...? Shield soldiers have a lower death rate, so their cultivation can accumulate higher.",
        xp_value: 317811, 
        rank: 2612,
        image: "image/enemy/E2612.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 3300000, attack:1750000, agility: 1280000, attack_speed: 1.2, defense: 1150000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.03},
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "战场·荒兽肉块", chance:0.07},
            {item_name: "废墟精华", chance:0.10},
            //50Z
        ],
    });
    enemy_templates["鎏银幽灵"] = new Enemy({
        name: "Gilded Silver Ghost",
        description: "Flowing Silver Guard... a kindred existence. Fight to the last moment — then slit your own throat and ascend!",
        xp_value: 317811, 
        rank: 2613,
        image: "image/enemy/E2613.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [16,36],
        spec_value:{},
        tags: [],
        stats: {health: 4000000, attack:1900000, agility: 1360000, attack_speed: 1.2, defense: 1320000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.03},
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "高能凝胶", chance:0.2},
            {item_name: "废墟精华", chance:0.20},
            //50Z
        ],
    });
    enemy_templates["血洛老年修士"] = new Enemy({
        name: "Xuelo Elder Cultivator",
        description: "The prefix is Xuelo, you know. The reason he's not that old is because he spent hundreds of years running across multiple worlds...",
        xp_value: 317811, 
        rank: 2614,
        image: "image/enemy/E2614.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 5600000, attack:1400000, agility: 1200000, attack_speed: 1.2, defense: 880000}, 
        loot_list: [
            {item_name: "殿堂黄宝石", chance:0.03},
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "废墟精华", chance:0.30},
            {item_name: "A7·能量核心", chance:0.16},
            //50Z
        ],
    });
    enemy_templates["初级卫兵A9"] = new Enemy({
        name: "Junior Guard A9",
        description: "Perhaps the rank should be called Planetary Tier Nine? Scattered Blossom below full HP, unbeatable at full HP.",
        xp_value: 317811, 
        rank: 2701,
        image: "image/enemy/E2701.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [37],
        spec_value:{},
        tags: [],
        stats: {health: 14400000, attack:3200000, agility: 1600000, attack_speed: 1.2, defense: 1250000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "殿堂红宝石", chance:0.005},
            {item_name: "重甲残骸", chance:0.09},
            //50Z
        ],
    });
    
    enemy_templates["领域之械A9"] = new Enemy({
        name: "Domain Mechanism A9",
        description: "A quite irritating Domain ability. Its stats are in the same tier as the Ruin Terror — the only silver lining is that Hall-tier gems raised the HP cap.",
        xp_value: 317811, 
        rank: 2702,
        image: "image/enemy/E2702.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [35],
        spec_value:{35:5000000},
        tags: [],
        stats: {health: 1840000, attack:2900000, agility: 1800000, attack_speed: 1.2, defense: 2000000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "殿堂红宝石", chance:0.005},
            {item_name: "雷电加护", chance:0.07},
            //50Z
        ],
    });

    
    enemy_templates["荒兽电法兵"] = new Enemy({
        name: "Wild Beast Lightning Mage Soldier",
        description: "At least it lost Scattered Blossom. The secret realm's low-HP harvester is gone for good.....",
        xp_value: 317811, 
        rank: 2703,
        image: "image/enemy/E2703.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [0],
        spec_value:{},
        tags: [],
        stats: {health: 3750000, attack:1000000, agility: 2000000, attack_speed: 1.2, defense: 1000000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "殿堂红宝石", chance:0.005},
            {item_name: "雷电加护", chance:0.08},
            //50Z
        ],
    });
    
    enemy_templates["黑桃重工A9"] = new Enemy({
        name: "Spades Heavy Industry A9",
        description: "Heavy Industry series (1/4). Has decent damage output and damage reduction, but its vitality is limited and fragile.",
        xp_value: 317811, 
        rank: 2704,
        image: "image/enemy/E2704.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [0,23],
        spec_value:{},
        tags: [],
        stats: {health: 5750000, attack:2250000, agility: 2200000, attack_speed: 1.2, defense: 1500000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.05},
            {item_name: "殿堂红宝石", chance:0.005},
            {item_name: "红黑印记", chance:0.06},
            //50Z
        ],
    });

    
    enemy_templates["夹击之械A9"] = new Enemy({
        name: "Pincer Mechanism A9",
        description: "Given that attacks in Neko RPG are conducted in linear infantry formation... flanking is utterly useless!",
        xp_value: 514229, 
        rank: 2705,
        image: "image/enemy/E2705.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 2250000, attack:2800000, agility: 2300000, attack_speed: 1.2, defense: 1600000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "雷电加护", chance:0.13},
            //90Z
        ],
    });

    
    enemy_templates["神权十字A9"] = new Enemy({
        name: "Divine Cross A9",
        description: "A perfectly ordinary heavy armored infantry. How did it split into two sets of armor?",
        xp_value: 514229, 
        rank: 2706,
        image: "image/enemy/E2706.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [26],
        spec_value:{},
        tags: [],
        stats: {health: 4100000, attack:1500000, agility: 2400000, attack_speed: 1.2, defense: 1500000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "重甲残骸", chance:0.18},
            //90Z
        ],
    });

    
    enemy_templates["梅花重工A9"] = new Enemy({
        name: "Clubs Heavy Industry A9",
        description: "Its specialties are Reversal and... Restraint. With that little defense, it must be a liability...",
        xp_value: 514229, 
        rank: 2707,
        image: "image/enemy/E2707.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [9,5],
        spec_value:{},
        tags: [],
        stats: {health: 28000000, attack:5400000, agility: 2500000, attack_speed: 1.2, defense: 1080000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "红黑印记", chance:0.14},
            //90Z
        ],
    });

    enemy_templates["古老符文"] = new Enemy({
        name: "Ancient Rune",
        description: "Huh? Is the one in the Dungeon your relative? You look exactly the same.",
        xp_value: 514229, 
        rank: 2708,
        image: "image/enemy/E2708.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [9],
        spec_value:{},
        tags: [],
        stats: {health: 3600000, attack:3500000, agility: 2600000, attack_speed: 1.2, defense: 1100000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "摩羽币", chance:0.07},
            //90Z
        ],
    });

    enemy_templates["生命熔炉A9"] = new Enemy({
        name: "Life Furnace A9",
        description: "The traitor is here. -20% area aura changed to -10% global aura... since area-based effects were too painful to deal with x",
        xp_value: 514229, 
        rank: 2709,
        image: "image/enemy/E2709.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [29],
        spec_value:{29:4000000},
        tags: [],
        stats: {health: 8800000, attack: 4900000, agility: 2700000, attack_speed: 1.2, defense: 1440000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "重甲残骸", chance:0.15},
            //90Z
        ],
    });

    
    enemy_templates["高级卫兵B1"] = new Enemy({
        name: "Senior Guard B1",
        description: "A9 and B1 grade lifeforms inside the ship are generally intermingled... sorry, walked onto the wrong set.",
        xp_value: 1346269, 
        rank: 2710,
        image: "image/enemy/E2710.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [37],
        spec_value:{},
        tags: [],
        stats: {health: 52800000, attack: 4700000, agility: 3600000, attack_speed: 1.2, defense: 2750000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "B1·能量核心", chance:0.15},
            {item_name: "重甲残骸", chance:0.25},
            //500Z
        ],
    });
    enemy_templates["白银之锋A9"] = new Enemy({
        name: "Silver Edge A9",
        description: "What are \"ordinary\" and \"all-in attack\" anyway?",
        xp_value: 514229, 
        rank: 2711,
        image: "image/enemy/E2711.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 700000, attack: 7500000, agility: 3000000, attack_speed: 1.2, defense: 2000000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "摩羽币", chance:0.07},
            //90Z
        ],
    });
    enemy_templates["黑铁战士B1"] = new Enemy({
        name: "Black Iron Warrior B1",
        description: "416! 416! 416! I am the ultimate defense killer!",
        xp_value: 1346269, 
        rank: 2712,
        image: "image/enemy/E2712.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 41600000, attack: 4160000, agility: 4160000, attack_speed: 1.2, defense: 4160000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "B1·能量核心", chance:0.15},
            {item_name: "摩羽币", chance:0.05},
            {item_name: "雷电加护", chance:0.4},
            //500Z
        ],
    });
    enemy_templates["持盾战士A9"] = new Enemy({
        name: "Shield Warrior A9",
        description: "No matter how many shields you carry, you'll never be as strong as that Sky Rank guy. Speaking of which, the Dungeon Rancher's 600,000 means nothing here...",
        xp_value: 514229, 
        rank: 2713,
        image: "image/enemy/E2713.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [1],
        spec_value:{},
        tags: [],
        stats: {health: 10, attack: 5000000, agility: 3200000, attack_speed: 1.2, defense: 3000000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "重甲残骸", chance:0.18},
            //90Z
        ],
    });
    enemy_templates["血洛游侠"] = new Enemy({
        name: "Xuelo Wandering Hero",
        description: "A dual-natured creature that is part mage, part bat. The bat side seems a bit stronger.",
        xp_value: 1346269, 
        rank: 2714,
        image: "image/enemy/E2714.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [10],
        spec_value:{},
        tags: [],
        stats: {health: 52800000, attack: 3200000, agility: 3200000, attack_speed: 1.2, defense: 1600000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "摩羽币", chance:0.3},
            //500Z
        ],
    });
    
    enemy_templates["方片重工A9"] = new Enemy({
        name: "Diamonds Heavy Industry A9",
        description: "Heavy Industry series (3/4). The best synergy between two special attributes in the series — feels like it could take on even B1-grade creatures easily!",
        xp_value: 514229, 
        rank: 2715,
        image: "image/enemy/E2715.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [8,40],
        spec_value:{8:10},
        tags: [],
        stats: {health: 4500000, attack: 5000000, agility: 3200000, attack_speed: 1.2, defense: 3000000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "红黑印记", chance:0.2},
            {item_name: "雷电加护", chance:0.4},
            //90Z
        ],
    });
    enemy_templates["燕岗狂战傀儡"] = new Enemy({
        name: "Yangang Berserker Golem",
        description: "How can a golem convert damage into life force? Truly an unsolved mystery.",
        xp_value: 1346269, 
        rank: 2716,
        image: "image/enemy/E2716.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [7,24],
        spec_value:{},
        tags: [],
        stats: {health: 2600000, attack: 4100000, agility: 3200000, attack_speed: 1.2, defense: 1900000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "B1·能量核心", chance:0.2},
            //500Z
        ],
    });
    
    enemy_templates["激光炮塔A9"] = new Enemy({
        name: "Laser Turret A9",
        description: "The laser is not a hit-received effect, but an attack effect! Regardless of whether the normal attack hits or not, the laser always hits~",
        xp_value: 514229, 
        rank: 2717,
        image: "image/enemy/E2717.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [43],
        spec_value:{43:2500000},
        tags: [],
        stats: {health: 960000, attack: 3600000, agility: 3400000, attack_speed: 1.2, defense: 2800000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "雷电加护", chance:0.2},
            //90Z
        ],
    });
    enemy_templates["舰船护卫A9"] = new Enemy({
        name: "Ship Guard A9",
        description: "Looks like Bai Fang somehow got his hands on two of these nearly out-of-power guards. His two are actually quite useful though — they can land a 6-hit combo.",
        xp_value: 514229, 
        rank: 2718,
        image: "image/enemy/E2718.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 19900000, attack: 3300000, agility: 3200000, attack_speed: 1.2, defense: 2330000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.04},
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "重甲残骸", chance:0.2},
            //90Z
        ],
    });
    
    enemy_templates["红桃重工B1"] = new Enemy({
        name: "Hearts Heavy Industry B1",
        description: "The pinnacle of the Heavy Industry series... what? Temporal Seal paired with Drink Shield? Are you kidding? Diamonds is still better.",
        xp_value: 1346269, 
        rank: 2719,
        image: "image/enemy/E2719.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [12,25],
        spec_value:{},
        tags: [],
        stats: {health: 1, attack: 4800000, agility: 3800000, attack_speed: 1.2, defense: 3000000}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "红黑印记", chance:0.8},
            //500Z
        ],
    });
    
    enemy_templates["塔门战甲B1"] = new Enemy({
        name: "Tower Gate Battle Armor B1",
        description: "Can summon many Ship Weeders. Though it looks a lot like an XP piñata...",
        xp_value: 1346269, 
        rank: 2801,
        image: "image/enemy/E2801.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [44],
        spec_value:{},
        tags: [],
        stats: {health: 1900e4, attack: 880e4, agility: 400e4, attack_speed: 1.2, defense: 200e4}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "红钢锭", chance:0.2},
            {item_name: "一捆高能凝胶", chance:0.01},
            //500Z
        ],
    });
    enemy_templates["万象天引B1"] = new Enemy({
        name: "Ten Thousand Phenomena Celestial Lure B1",
        description: "Looks like some kind of Aladdin's lamp. But it won't be granting your wishes.",
        xp_value: 1346269, 
        rank: 2802,
        image: "image/enemy/E2802.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 1521e4, attack: 740e4, agility: 420e4, attack_speed: 1.2, defense: 280e4}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "血气升腾药剂", chance:0.1},
            {item_name: "一捆B1·能量核心", chance:0.001},
            //500Z
        ],
    });
     enemy_templates["镭射步兵B1"] = new Enemy({
        name: "Laser Infantry B1",
        description: "As long as you can hit it, you won't take damage from the wicked sniper shot. But doesn't \"laser\" mean laser too...",
        xp_value: 1346269, 
        rank: 2803,
        image: "image/enemy/E2803.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [29],
        spec_value:{29:10000000},
        tags: [],
        stats: {health: 640e4, attack: 600e4, agility: 400e4, attack_speed: 1.2, defense: 420e4}, 
        loot_list: [
            {item_name: "殿堂蓝宝石", chance:0.02},
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "红黑印记", chance:0.2},
            {item_name: "一捆B1·能量核心", chance:0.001},
            //500Z
        ],
    });
    enemy_templates["空间三角B1"] = new Enemy({
        name: "Space Triangle B1",
        description: "Actually just the core enemy. The reason the outer one has so many gems... king of the hill, desu.",
        xp_value: 2178309, 
        rank: 2804,
        image: "image/enemy/E2804.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 1050e4, attack: 650e4, agility: 440e4, attack_speed: 1.2, defense: 350e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "殿堂绿宝石", chance:0.02},
            {item_name: "摩羽币", chance:0.5},
            {item_name: "一捆高能凝胶", chance:0.006},
            //900Z
        ],
    });
    enemy_templates["舰船除草机B1"] = new Enemy({
        name: "Ship Weeder B1",
        description: "Actually quite tricky, but as long as you have enough wall-breaking pickaxes... I mean Green Blade Coins.",
        xp_value: 2178309, 
        rank: 2805,
        image: "image/enemy/E2805.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [8,18],
        spec_value:{8:10,18:10e9},
        tags: [],
        stats: {health: 529e4, attack: 830e4, agility: 460e4, attack_speed: 1.2, defense: 350e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "殿堂绿宝石", chance:0.02},
            {item_name: "紫色刀币", chance:0.0009},
            //900Z
        ],
    });
    enemy_templates["异化者B1"] = new Enemy({
        name: "Aberrant B1",
        description: "In the end, Light Chasing got the MVP. Why keep staring at that damage number? It'll corrupt all the effort put into Reversal!",
        xp_value: 2178309, 
        rank: 2806,
        image: "image/enemy/E2806.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [9],
        spec_value:{},
        tags: [],
        stats: {health: 850e4, attack: 770e4, agility: 480e4, attack_speed: 1.2, defense: 380e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "殿堂绿宝石", chance:0.02},
            {item_name: "血气升腾药剂", chance:0.13},
            {item_name: "一捆高能凝胶", chance:0.03},
            //900Z
        ],
    });
    enemy_templates["核爆能源"] = new Enemy({
        name: "Nuclear Blast Energy",
        description: "A real nuclear explosion couldn't be much worse than this. Speaking of which, should the Thirteen Axes consider recruiting a nuclear bomb?",
        xp_value: 3524578, 
        rank: 2807,
        image: "image/enemy/E2807.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 5555.5e4, attack: 1111e4, agility: 500e4, attack_speed: 1.2, defense: 0e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "雷电加护", chance:1},
            {item_name: "一捆B1·能量核心", chance:0.004},
            //1.6D
        ],
    });
    enemy_templates["鲜血之锋B1"] = new Enemy({
        name: "Blood Edge B1",
        description: "What? That much HP? Scattered Blossom? Would anyone believe it's only Sky Tier One? Go fetch the magic-attack Restraint grandmaster, quick!",
        xp_value: 5702887, 
        rank: 2808,
        image: "image/enemy/E2808.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +++</b></span>",
        size: "small",
        spec: [37],
        spec_value:{},
        tags: [],
        stats: {health: 81920e4, attack: 1600e4, agility: 600e4, attack_speed: 1.2, defense: 10e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "血气升腾药剂", chance:0.5},
            //1.6D
        ],
    });
    enemy_templates["剧毒恐怖B1"] = new Enemy({
        name: "Deadly Poison Terror B1",
        description: "Still easier to fight than the one below you. So far no poison has ever rivaled the [Mario Mushroom]...",
        xp_value: 2178309, 
        rank: 2809,
        image: "image/enemy/E2809.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 450e4, attack: 940e4, agility: 540e4, attack_speed: 1.2, defense: 500e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "殿堂绿宝石", chance:0.02},
            {item_name: "一捆B1·能量核心", chance:0.003},
            //900Z
        ],
    });
    enemy_templates["黄金茸茸"] = new Enemy({
        name: "Golden Fluffy",
        description: "The precious metal Fluffy seems like a solid evolution path. But personally, the back-to-basics [Friendly Fluffy] is the true ultimate form.",
        xp_value: 3524578, 
        rank: 2810,
        image: "image/enemy/E2810.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 800e4, attack: 900e4, agility: 560e4, attack_speed: 1.2, defense: 240e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "一捆高能凝胶", chance:0.05},
            //1.6D
        ],
    });
    enemy_templates["银色血眼B1"] = new Enemy({
        name: "Silver Blood Eye B1",
        description: "The long-awaited (?) armored attribute. The trident is made to crack hard rocks like you!",
        xp_value: 2178309, 
        rank: 2811,
        image: "image/enemy/E2811.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [1],
        spec_value:{},
        tags: [],
        stats: {health: 28, attack: 1100e4, agility: 600e4, attack_speed: 1.2, defense: 600e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "殿堂绿宝石", chance:0.02},
            {item_name: "红钢锭", chance:0.33},
            {item_name: "一捆B1·能量核心", chance:0.001},
            //900Z
        ],
    });
    enemy_templates["光子石像B1"] = new Enemy({
        name: "Photon Stone Statue B1",
        description: "Be wary of anything related to [light]. Sky Tier One and arc's constant 10.6 have become the same tier...",
        xp_value: 5702887, 
        rank: 2812,
        image: "image/enemy/E2812.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +++</b></span>",
        size: "small",
        spec: [40],
        spec_value:{},
        tags: [],
        stats: {health: 500e4, attack: 1050e4, agility: 640e4, attack_speed: 1.2, defense: 550e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "一捆B1·能量核心", chance:0.0025},
            {item_name: "B1·能量核心", chance:0.25},
            {item_name: "A7·能量核心", chance:2.5},
            //1.6D
        ],
    });
    enemy_templates["游走三头蛇"] = new Enemy({
        name: "Roaming Three-Headed Serpent",
        description: "How come it hasn't caused a mechanical short circuit on the ship? The protection work was done very well.",
        xp_value: 3524578, 
        rank: 2813,
        image: "image/enemy/E2813.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 4400e4, attack: 980e4, agility: 660e4, attack_speed: 1.2, defense: 420e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "战场·荒兽肉排", chance:1},
            {item_name: "一捆高能凝胶", chance:0.05},
            //1.6D
        ],
    });
    enemy_templates["质子粉碎机B1"] = new Enemy({
        name: "Proton Crusher B1",
        description: "Oh no—— quark confinement has broken down——",
        xp_value: 2178309, 
        rank: 2814,
        image: "image/enemy/E2814.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [7],
        spec_value:{},
        tags: [],
        stats: {health: 1440e4, attack: 960e4, agility: 680e4, attack_speed: 1.2, defense: 500e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.05},
            {item_name: "殿堂绿宝石", chance:0.02},
            {item_name: "雷电加护", chance:1},
            {item_name: "一捆高能凝胶", chance:0.02},
            //900Z
        ],
    });
    enemy_templates["城主府基层"] = new Enemy({
        name: "City Lord Mansion Grunt",
        description: "Not stated explicitly, but the one immune to greed should be Yangang City's City Lord Mansion. Swift Dash is out of the meta... now even Hurricane would be embarrassing to show.",
        xp_value: 3524578, 
        rank: 2815,
        image: "image/enemy/E2815.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2</b></span>",
        size: "small",
        spec: [4],
        spec_value:{},
        tags: [],
        stats: {health: 422.5e4, attack: 2500e4, agility: 680e4, attack_speed: 1.2, defense: 640e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "绿色刀币", chance:0.4},
            {item_name: "绿色刀币", chance:0.4},
            {item_name: "绿色刀币", chance:0.4},
            {item_name: "绿色刀币", chance:0.4},
            //1.6D
        ],
    });
    enemy_templates["合金弹头B1"] = new Enemy({
        name: "Alloy Warhead B1",
        description: "How does a warhead have segmented strikes like Sacred Formation?! And it's so incredibly tanky.",
        xp_value: 5702887, 
        rank: 2816,
        image: "image/enemy/E2816.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +++</b></span>",
        size: "small",
        spec: [42],
        spec_value:{},
        tags: [],
        stats: {health: 1764e4, attack: 1000e4, agility: 700e4, attack_speed: 1.2, defense: 700e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "红钢锭", chance:0.2},
            {item_name: "一捆B1·能量核心", chance:0.006},
            //1.6D
        ],
    });
    enemy_templates["深邃之暗B2"] = new Enemy({
        name: "Abyssal Darkness B2",
        description: "Its base stats are tremendously powerful, but thankfully it doesn't have the bizarre masteries that those Tier One specialized robots have.",
        xp_value: 3524578, 
        rank: 2817,
        image: "image/enemy/E2817.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 7744e4, attack: 1296e4, agility: 720e4, attack_speed: 1.2, defense: 720e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "一捆B1·能量核心", chance:0.008},
            //1.6D
        ],
    });
    enemy_templates["无面修者"] = new Enemy({
        name: "Faceless Cultivator",
        description: "Curious why there are so few Sky Tier Two enemies? The answer is that the classification among the Beyond-Sky tribes is very strict — many B2-grade ones were classified as B1...",
        xp_value: 5702887, 
        rank: 3101,
        image: "image/enemy/E3101.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2 +</b></span>",
        spec: [],
        stats: {health: 600e4, attack: 1490e4, agility: 1080e4, attack_speed: 1.2, defense: 900e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "荒兽凭证", chance:1.0},
            //2.8D
        ],
    });
    enemy_templates["大教掌灯人"] = new Enemy({
        name: "Grand Temple Lamplighter",
        description: "Upon discovering during the beast tide that a large section of the soul lamps at home had gone out, he is now furiously preparing to take revenge on the wild beasts!",
        xp_value: 9227465, 
        rank: 3102,
        image: "image/enemy/E3102.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [],
        stats: {health: 880e4, attack: 1580e4, agility: 1200e4, attack_speed: 1.3, defense: 1080e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "沼泽兽油", chance:0.1},
            //5D
        ],
    });
    enemy_templates["单眼蝠幼体"] = new Enemy({
        name: "Cyclops Bat Juvenile",
        description: "A bat with a seemingly very robust bloodline — thick-hided and tough-fleshed. But... did something unclean sneak into your innate talent?",
        xp_value: 5702887, 
        rank: 3103,
        image: "image/enemy/E3103.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2 +</b></span>",
        spec: [5],
        stats: {health: 9025e4, attack: 1680e4, agility: 1200e4, attack_speed: 1.3, defense: 400e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "沼泽兽油", chance:0.04},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            //2.8D
        ],
    });
    enemy_templates["淳羽家族近卫"] = new Enemy({
        name: "Chunyu Family Guard",
        description: "As the number one family in the Yangang Domain, why use poison? *I won't tell you anything!*",
        xp_value: 5702887, 
        rank: 3104,
        image: "image/enemy/E3104.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2 +</b></span>",
        spec: [8],
        spec_value: {8:10},
        stats: {health: 350e4, attack: 1850e4, agility: 1320e4, attack_speed: 1.3, defense: 800e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "紫色刀币", chance:0.001},
            {item_name: "荒兽凭证", chance:1},
            //2.8D
        ],
    });
    enemy_templates["赫尔沼泽野火"] = new Enemy({
        name: "Hel Swamp Wildfire",
        description: "A wild \"Spirit\" that uses fire as its vessel. Its temperature is far less than a nuclear explosion, yet it commands multiple abilities.",
        xp_value: 5702887, 
        rank: 3105,
        image: "image/enemy/E3105.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 2 +</b></span>",
        spec: [23,0],
        spec_value: {8:10},
        stats: {health: 480e4, attack: 1200e4, agility: 1320e4, attack_speed: 1.3, defense: 720e4}, 
        loot_list: [
            {item_name: "殿堂红宝石", chance:0.02},
            {item_name: "殿堂绿宝石", chance:0.05},
            {item_name: "荧光精华", chance:0.04},
            //2.8D
        ],
    });
    enemy_templates["地龙成长期"] = new Enemy({
        name: "Earth Dragon Growth Stage",
        description: "In theory, the Sky Rank is already capable of flight. But its combat style and weight means it won't stay airborne for long.",
        xp_value: 9227465, 
        rank: 3106,
        image: "image/enemy/E3106.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [],
        stats: {health: 2000e4, attack: 1900e4, agility: 1440e4, attack_speed: 1.3, defense: 1225e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "沼泽·荒兽肉块", chance:0.05},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            //5D
        ],
    });
    enemy_templates["圣荒杀手傀儡"] = new Enemy({
        name: "Shenghuang Killer Golem",
        description: "A golem imported from Shenghuang City. Because it's too dumb, it won't go money-crazy like other Shenghuang City units — but the cost is that it can't tell friend from foe.",
        xp_value: 9227465, 
        rank: 3107,
        image: "image/enemy/E3107.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [10],
        stats: {health: 1900e4, attack: 2100e4, agility: 1440e4, attack_speed: 1.3, defense: 550e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "一捆B1·能量核心", chance:0.02},
            //5D
        ],
    });
    enemy_templates["小门派供奉"] = new Enemy({
        name: "Minor Sect Retainer",
        description: "A cultivator who joined the suppression operation to face the beast tide threat. You ask about the 3-hit combo? Take a look at that attack speed (laughs)",
        xp_value: 9227465, 
        rank: 3108,
        image: "image/enemy/E3108.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [],
        stats: {health: 3250e4, attack: 1750e4, agility: 1560e4, attack_speed: 3.9, defense: 500e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "荒兽凭证", chance:2.5},
            //5D
        ],
    });
    enemy_templates["化灵蝶"] = new Enemy({
        name: "Spirit-Transformed Butterfly",
        description: "Floral Spirit Slime? It feels like a complete homophone of that creature.",
        xp_value: 9227465, 
        rank: 3109,
        image: "image/enemy/E3109.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [31],
        stats: {health: 800e4, attack: 2116e4, agility: 1620e4, attack_speed: 1.3, defense: 1100e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            {item_name: "荧光精华", chance:0.06},
            //5D
        ],
    });
    enemy_templates["沼泽石灵"] = new Enemy({
        name: "Swamp Stone Spirit",
        description: "Is there some kind of stone deity for this era? Why are there armored stone monsters everywhere? Also, many wild beasts have crashed into it and died, so it's covered in oil..",
        xp_value: 9227465, 
        rank: 3110,
        image: "image/enemy/E3110.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [1],
        stats: {health: 20, attack: 2600e4, agility: 1680e4, attack_speed: 1.3, defense: 1300e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            {item_name: "沼泽兽油", chance:0.1},
            //5D
        ],
    });
    enemy_templates["冈崎猫妖"] = new Enemy({
        name: "Okazaki Cat Fiend",
        description: "Sounds like a cat fiend from District 11. Absolutely plays dirty with surprise attacks!",
        xp_value: 9227465, 
        rank: 3111,
        image: "image/enemy/E3111.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [2],
        stats: {health: 240e4, attack: 9000e4, agility: 1680e4, attack_speed: 1.3, defense: 1500e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            {item_name: "沼泽·荒兽肉块", chance:0.08},
            //5D
        ],
    });
    enemy_templates["沉陷死者"] = new Enemy({
        name: "Sunken Corpse",
        description: "The 1-4 Explorer's Vengeful Spirit also had the Otherworld Gate. It seems to be some kind of death-related mastery...",
        xp_value: 9227465, 
        rank: 3112,
        image: "image/enemy/E3112.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3</b></span>",
        spec: [15],
        stats: {health: 2000e4, attack: 4000e4, agility: 1800e4, attack_speed: 1.3, defense: 1400e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.04},
            {item_name: "史诗黄宝石", chance:0.015},
            {item_name: "沼泽兽油", chance:0.1},
            //5D
        ],
    });
    enemy_templates["赫尔沼泽飞鼠"] = new Enemy({
        name: "Hel Swamp Flying Rat",
        description: "When a rat takes to the sky, is it still a rat? Or can it already be classified as a flesh-winged bird?",
        xp_value: 14930352, 
        rank: 3113,
        image: "image/enemy/E3113.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [],
        stats: {health: 1296e4, attack: 2400e4, agility: 1860e4, attack_speed: 1.3, defense: 1250e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            {item_name: "沼泽·荒兽肉块", chance:0.12},
            {item_name: "荧光精华", chance:0.04},
            //9D
        ],
    });
    enemy_templates["赫尔沼泽蝠"] = new Enemy({
        name: "Hel Swamp Bat",
        description: "Just imagining the scene of a bat swooping down from the sky clutching a sword... it makes me want to laugh w",
        xp_value: 14930352, 
        rank: 3114,
        image: "image/enemy/E3114.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [20],
        stats: {health: 400e4, attack: 2000e4, agility: 1920e4, attack_speed: 1.3, defense: 1350e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            {item_name: "荧光精华", chance:0.15},
            //9D
        ],
    });
    enemy_templates["不瞑之目"] = new Enemy({
        name: "Unsleeping Eye",
        description: "Staaare~ (Wakaba Mutsumi emote.jpg)",
        xp_value: 14930352, 
        rank: 3115,
        image: "image/enemy/E3115.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [19],
        stats: {health: 1849e4, attack: 2600e4, agility: 1780e4, attack_speed: 1.3, defense: 1200e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荧光精华", chance:0.16},
            //9D
        ],
    });
    enemy_templates["兰陵天空骑士"] = new Enemy({
        name: "Lanling Sky Knight",
        description: "A Sky Rank knight sounds about as plausible as condensing fighting spirit into a horse. But it seems knight is just a title here~",
        xp_value: 14930352, 
        rank: 3116,
        image: "image/enemy/E3116.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [39],
        spec_value: {39:1000e4},
        stats: {health: 1280e4, attack: 2200e4, agility: 2040e4, attack_speed: 1.3, defense: 1681e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荒兽凭证", chance:3.2},
            //9D
        ],
    });
    enemy_templates["大教外门弟子"] = new Enemy({
        name: "Grand Temple Outer Disciple",
        description: "What's the relationship between a Temple and a Sect? But a burst-attack-focused temple like this doesn't seem like it'll last long.",
        xp_value: 14930352, 
        rank: 3117,
        image: "image/enemy/E3117.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [],
        stats: {health: 300e4, attack: 6600e4, agility: 2100e4, attack_speed: 1.3, defense: 1444e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荒兽凭证", chance:4.0},
            //9D
        ],
    });
    enemy_templates["燕岗精英佣兵"] = new Enemy({
        name: "Yangang Elite Mercenary",
        description: "In all martial arts under heaven, only speed is unbreakable. That is the guiding principle of these blade-licking mercenaries. Though they don't seem all that fast.",
        xp_value: 14930352, 
        rank: 3118,
        image: "image/enemy/E3118.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [],
        stats: {health: 900e4, attack: 2401e4, agility: 2160e4, attack_speed: 2.7, defense: 1400e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荒兽凭证", chance:2.0},
            {item_name: "沼泽兽油", chance:0.1},
            //9D
        ],
    });
    enemy_templates["凌空级魔法师"] = new Enemy({
        name: "Sky-Soaring Rank Mage",
        description: "Balanced stat allocation is indeed the meta answer in some sense. Full defense + magic attack has theoretically higher win rates, but can't adapt to the ever-changing battlefield.",
        xp_value: 14930352, 
        rank: 3119,
        image: "image/enemy/E3119.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [],
        stats: {health: 6400e4, attack: 1800e4, agility: 2220e4, attack_speed: 1.2, defense: 1800e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "一捆B1·能量核心", chance:0.04},
            //9D
        ],
    });
    enemy_templates["飞龙成长期"] = new Enemy({
        name: "Wyvern Growth Stage",
        description: "A dragon whose growth stage was also accelerated by primordial energy radiation. Seems to innately know how to squeeze twice the effect out of a single unit of power.",
        xp_value: 14930352, 
        rank: 3120,
        image: "image/enemy/E3120.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [],
        stats: {health: 3844e4, attack: 3000e4, agility: 2222e4, attack_speed: 1.2, defense: 1500e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荒兽凭证", chance:1,ignore_luck:true},
            {item_name: "沼泽兽油", chance:0.08},
            {item_name: "沼泽·荒兽肉块", chance:0.08},
            //9D
        ],
    });
    //【LIFE CHANGE】
    // 10%↑
    //
    // 20%↓

    enemy_templates["有角族壮年"] = new Enemy({
        name: "Horned Tribe Adult",
        description: "An evolved version of the Wild Beast Forest enemy. Does a berserker aesthetic really go with that mastery...",
        xp_value: 14930352, 
        rank: 3201,
        image: "image/enemy/E3201.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [9],
        stats: {health: 11200e4, attack: 3100e4, agility: 2400e4, attack_speed: 1.3, defense: 1200e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "天空兽角", chance:0.025},
            //9D
        ],
    });
    
    enemy_templates["黑森异惑之花"] = new Enemy({
        name: "Black Forest Bewildering Flower",
        description: "Sounds like the XOR Flower. Is there an OR Flower or an AND Flower?",
        xp_value: 14930352, 
        rank: 3202,
        image: "image/enemy/E3202.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [8],
        spec_value: {8:10},
        stats: {health: 10000e4, attack: 3300e4, agility: 2520e4, attack_speed: 1.3, defense: 1750e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "荧光精华", chance:0.05},
            {item_name: "黑森叶片", chance:0.01},
            //9D
        ],
    });
    enemy_templates["黑森镔铁战士"] = new Enemy({
        name: "Black Forest Iron Warrior",
        description: "Unfortunately there's no Tower Gate Battle Armor B3 here to summon a whole nest at once. Otherwise it'd be quite a headache.",
        xp_value: 14930352, 
        rank: 3203,
        image: "image/enemy/E3203.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [],
        stats: {health: 3864e4, attack: 3750e4, agility: 2640e4, attack_speed: 1.3, defense: 2300e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "B4·能量核心", chance:0.02},
            {item_name: "黑白枝丫", chance:0.015},
            //9D
        ],
    });
    enemy_templates["黑森骸骨"] = new Enemy({
        name: "Black Forest Skeleton",
        description: "Nothing like any of the previous skeletons in aesthetic. 99^2, 2^12, 7^4... gone mad studying math?",
        xp_value: 14930352, 
        rank: 3204,
        image: "image/enemy/E3204.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 3 +</b></span>",
        spec: [32],
        stats: {health: 1960.2e4, attack: 4096e4, agility: 2662e4, attack_speed: 1.331, defense: 2401e4}, 
        loot_list: [
            {item_name: "殿堂绿宝石", chance:0.015},
            {item_name: "史诗黄宝石", chance:0.04},
            {item_name: "B4·能量核心", chance:0.03},
            //9D
        ],
    });
    enemy_templates["司雍世界骨干"] = new Enemy({
        name: "Siyong World Core Member",
        description: "Honestly I think the one below is more deserving of the title \"backbone\". B4 rank is too low for a position of power, but just right for a monster.",
        xp_value: 24157817, 
        rank: 3205,
        image: "image/enemy/E3205.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        spec: [],
        stats: {health: 15000e4, attack: 5000e4, agility: 3276.8e4, attack_speed: 1.3, defense: 2500e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.035},
            {item_name: "史诗蓝宝石", chance:0.014},
            {item_name: "黑白枝丫", chance:0.03},
            {item_name: "黑森叶片", chance:0.015},
            //16D
        ],
    });
    enemy_templates["黑森僵尸茸茸"] = new Enemy({
        name: "Black Forest Zombie Fluffy",
        description: "So Fluffies can undergo corpse transformation too! I thought they were the type that would just dissolve when they died...",
        xp_value: 24157817, 
        rank: 3206,
        image: "image/enemy/E3206.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        spec: [9],
        stats: {health: 11200e4, attack: 4400e4, agility: 3430e4, attack_speed: 1.3, defense: 2500e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.035},
            {item_name: "史诗蓝宝石", chance:0.014},
            {item_name: "荧光精华", chance:0.09},
            {item_name: "B4·能量核心", chance:0.05},
            //16D
        ],
    });
    enemy_templates["黑森猿人战士"] = new Enemy({
        name: "Black Forest Ape Warrior",
        description: "Why is it only humans that can't be made into steaks?",
        xp_value: 24157817, 
        rank: 3207,
        image: "image/enemy/E3207.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        spec: [],
        stats: {health: 9000e4, attack: 5400e4, agility: 3600e4, attack_speed: 1.3, defense: 3000e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.035},
            {item_name: "史诗蓝宝石", chance:0.014},
            {item_name: "天空兽角", chance:0.04},
            //16D
        ],
    });
    enemy_templates["怨灵探险者"] = new Enemy({
        name: "Wraith Adventurer",
        description: "Even its clothes have faded. How many years has it been drifting in the Qingye River?",
        xp_value: 24157817, 
        rank: 3208,
        image: "image/enemy/E3208.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        spec: [47],
        stats: {health: 1e4, attack: 5000e4, agility: 4000e4, attack_speed: 1.6, defense: 3200e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.035},
            {item_name: "史诗蓝宝石", chance:0.014},
            {item_name: "黑白枝丫", chance:0.04},
            //16D
        ],
    });
    enemy_templates["兰陵城深骑士"] = new Enemy({
        name: "Lanling City Deep Knight",
        description: "Don't tell me \"Deep Knight\" just means the clothing is darker. Seems like B9-grade [Blue Gold Essence] plating... truly wealthy.",
        xp_value: 24157817, 
        rank: 3209,
        image: "image/enemy/E3209.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        spec: [39],
        spec_value:{39:0.8e8},
        stats: {health: 11000e4, attack: 4200e4, agility: 4200e4, attack_speed: 1.2, defense: 2800e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.035},
            {item_name: "史诗蓝宝石", chance:0.014},
            {item_name: "秘银锭", chance:0.3},
            //16D
        ],
    });
    enemy_templates["黑森蝎龙"] = new Enemy({
        name: "Black Forest Scorpion Dragon",
        description: "Do you remember the terror of being dominated by that burst-attack Scorpion Dragon deep in the secret realm? From here on, normal enemy HP is doubled!",
        xp_value: 24157817, 
        rank: 3210,
        image: "image/enemy/E3210.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        spec: [42],
        stats: {health: 15842e4, attack: 5400e4, agility: 4400e4, attack_speed: 1.2, defense: 2700e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.035},
            {item_name: "史诗蓝宝石", chance:0.014},
            {item_name: "黑白枝丫", chance:0.02},
            {item_name: "天空兽角", chance:0.03},
            //16D
        ],
    });

    enemy_templates["黑森猎兵"] = new Enemy({
        name: "Black Forest Hunter",
        description: "Hey, and here comes the burst-attack type~",
        xp_value: 24157817, 
        rank: 3211,
        image: "image/enemy/E3211.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        spec: [26],
        stats: {health: 6000e4, attack: 4500e4, agility: 4400e4, attack_speed: 1.4, defense: 3400e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.035},
            {item_name: "天空兽角", chance:0.04},
            //16D
        ],
    });
    enemy_templates["石风家族队长"] = new Enemy({
        name: "Shifeng Family Captain",
        description: "To this day we still don't know why the Shifeng Family would put Sky Tier Four and Earth Tier One in the same team. The nouveau riche family's lack of depth is plain to see.",
        xp_value: 39088169, 
        rank: 3212,
        image: "image/enemy/E3212.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [],
        stats: {health: 13000e4, attack: 5600e4, agility: 4600e4, attack_speed: 1.3, defense: 3800e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.014},
            {item_name: "史诗蓝宝石", chance:0.035},
            {item_name: "紫色刀币", chance:0.03},
            //28D
        ],
    });
    enemy_templates["凶悍树妖"] = new Enemy({
        name: "Ferocious Tree Fiend",
        description: "If there were one of these on the Fog Island, Babata would probably never find a successor.",
        xp_value: 39088169, 
        rank: 3213,
        image: "image/enemy/E3213.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [],
        stats: {health: 20000e4, attack: 11000e4, agility: 4800e4, attack_speed: 1.2, defense: 0}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.014},
            {item_name: "史诗蓝宝石", chance:0.035},
            {item_name: "黑森叶片", chance:0.06},
            //28D
        ],
    });
    enemy_templates["人立电法茸茸"] = new Enemy({
        name: "Upright Lightning Mage Fluffy",
        description: "Zzzzap—— Shiny Pikachu (crossed out), descends!",
        xp_value: 39088169, 
        rank: 3214,
        image: "image/enemy/E3214.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [0],
        stats: {health: 9600e4, attack: 2200e4, agility: 4800e4, attack_speed: 1.2, defense: 4400e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.014},
            {item_name: "史诗蓝宝石", chance:0.035},
            {item_name: "荧光精华", chance:0.2},
            {item_name: "天空兽角", chance:0.05},
            //28D
        ],
    });
    enemy_templates["嫉妒毒虫"] = new Enemy({
        name: "Envious Poison Bug",
        description: "Envy has made the Fluffy unrecognizable. Why do you get a sword hilt made from a ship's reactor?! Waaaaah!",
        xp_value: 39088169, 
        rank: 3215,
        image: "image/enemy/E3215.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [20,46],
        stats: {health: 3e8, attack: 6300e4, agility: 5000e4, attack_speed: 1.5, defense: 2800e4}, 
        loot_list: [
            {item_name: "史诗黄宝石", chance:0.014},
            {item_name: "史诗蓝宝石", chance:0.035},
            {item_name: "B4·能量核心", chance:0.05},
            {item_name: "黑白枝丫", chance:0.07},
            //28D
        ],
    });


    enemy_templates["冰原之痕"] = new Enemy({
        name: "Glacial Plain Trace",
        description: "A skeleton born from ice elements — its vitality is remarkably tenacious!",
        xp_value: 39088169, 
        rank: 3301,
        image: "image/enemy/E3301.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [],
        stats: {health: 11.552e8, attack: 7225e4, agility: 5400e4, attack_speed: 1.2, defense: 2100e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.030},
            {item_name: "史诗红宝石", chance:0.006},
            {item_name: "多孔冰晶", chance:0.04},
            //28D
        ],
    });
    enemy_templates["出芽茸茸战士"] = new Enemy({
        name: "Budding Fluffy Warrior",
        description: "Didn't expect a sequel~ Neko has tapped less than 1% of the Fluffy's potential.",
        xp_value: 39088169, 
        rank: 3302,
        image: "image/enemy/E3302.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [4],
        stats: {health: 2.52e8, attack: 8200e4, agility: 5700e4, attack_speed: 1.4, defense: 4000e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.030},
            {item_name: "史诗红宝石", chance:0.006},
            {item_name: "冰原超流体", chance:0.03},
            //28D
        ],
    });
    enemy_templates["冰原骑士"] = new Enemy({
        name: "Glacial Plain Knight",
        description: "Didn't you know? Scattered Blossom only weakens people when you yourself have enough HP.",
        xp_value: 39088169, 
        rank: 3303,
        image: "image/enemy/E3303.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [37],
        stats: {health: 4.232e8, attack: 7900e4, agility: 6000e4, attack_speed: 1.3, defense: 5200e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.030},
            {item_name: "史诗红宝石", chance:0.006},
            {item_name: "光暗枝丫", chance:0.06},
            //28D
        ],
    });
    enemy_templates["冰原近卫"] = new Enemy({
        name: "Glacial Plain Royal Guard",
        description: "The Ice Spike Sword can cut people regardless of how much HP you have. Truly a powerful mastery...",
        xp_value: 39088169, 
        rank: 3304,
        image: "image/enemy/E3304.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [48],
        spec_value:{48:80e4},
        stats: {health: 2.16e8, attack: 8600e4, agility: 6300e4, attack_speed: 1.3, defense: 5700e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.030},
            {item_name: "史诗红宝石", chance:0.006},
            {item_name: "B4·能量核心", chance:0.08},
            //28D
        ],
    });
    enemy_templates["天空级死士"] = new Enemy({
        name: "Sky Rank Death Warrior",
        description: "For a death warrior, it doesn't even have self-destruct — all damage-boosting skills... and Heavenly Sword was too hard so it never learned it!",
        xp_value: 39088169, 
        rank: 3305,
        image: "image/enemy/E3305.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 +</b></span>",
        spec: [3,7],
        stats: {health: 3.362e8, attack: 8100e4, agility: 6600e4, attack_speed: 1.3, defense: 4200e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.030},
            {item_name: "史诗红宝石", chance:0.006},
            {item_name: "B4·能量核心", chance:0.04},
            {item_name: "玄冰果实", chance:0.0005},
            //28D
        ],
    });
    enemy_templates["司雍传道士"] = new Enemy({
        name: "Siyong Missionary",
        description: "Looks exactly like the HP tank from the Boundary Lake, but it's actually a burst-attack type!",
        xp_value: 63245986, 
        rank: 3306,
        image: "image/enemy/E3306.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [19],
        stats: {health: 6.48e8, attack: 10700e4, agility: 6200e4, attack_speed: 1.3, defense: 5200e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "多孔冰晶", chance:0.06},
            //50D
        ],
    });
    enemy_templates["冰原出芽茸茸"] = new Enemy({
        name: "Glacial Plain Budding Fluffy",
        description: "The missing cyan Budding Fluffy has finally been found! Although it turned itself this color through external means.",
        xp_value: 63245986, 
        rank: 3307,
        image: "image/enemy/E3307.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [49],
        spec_value: {49:{rnd:200,hp:0.3e8}},
        stats: {health: 3.6e8, attack: 13000e4, agility: 7200e4, attack_speed: 0.9, defense: 5400e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "冰原超流体", chance:0.04},
            //50D
        ],
    });
    enemy_templates["出芽红茸战士"] = new Enemy({
        name: "Budding Red Fluffy Warrior",
        description: "This is the rainbow attack! Fluffy family, move out~",
        xp_value: 63245986, 
        rank: 3308,
        image: "image/enemy/E3308.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [],
        stats: {health: 1.92e8, attack: 1.98e8, agility: 7800e4, attack_speed: 1.2, defense: 6800e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "冰原超流体", chance:0.05},
            //50D
        ],
    });
    enemy_templates["冰原之空骸"] = new Enemy({
        name: "Glacial Plain Sky Skeleton",
        description: "Looks powerful, and actually isn't weak at all. Taking a 40-hit combo from it would be quite a handful.",
        xp_value: 63245986, 
        rank: 3309,
        image: "image/enemy/E3309.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [48],
        spec_value: {48:100e4},
        stats: {health: 14.45e8, attack: 9216e4, agility: 8100e4, attack_speed: 1.5, defense: 4900e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "多孔冰晶", chance:0.025},
            {item_name: "玄冰果实", chance:0.001},
            //50D
        ],
    });
    enemy_templates["掠冰之蝠"] = new Enemy({
        name: "Ice-Raiding Bat",
        description: "6-hit combo... at least easier to deal with than those that front-load massive damage right at the start, right?",
        xp_value: 63245986, 
        rank: 3310,
        image: "image/enemy/E3310.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [33],
        spec_value: {33:6},
        stats: {health: 5.618e8, attack: 12900e4, agility: 8400e4, attack_speed: 1.1, defense: 6500e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "光暗枝丫", chance:0.1},
            //50D
        ],
    });
    enemy_templates["霜傀儡"] = new Enemy({
        name: "Frost Golem",
        description: "Would shoveling underneath it to make snowballs be somewhat profitable?",
        xp_value: 63245986, 
        rank: 3311,
        image: "image/enemy/E3311.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [50],
        spec_value: {50:210e4},
        stats: {health: 3.52e8, attack: 18500e4, agility: 8800e4, attack_speed: 1.4, defense: 7500e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "B4·能量核心", chance:0.2},
            {item_name: "玄冰果实", chance:0.0008},
            //50D
        ],
    });
    enemy_templates["冰原荒兽"] = new Enemy({
        name: "Glacial Plain Wild Beast",
        description: "Why are there HP-draining masteries everywhere in this place?! So scary, so scary, so scary……",
        xp_value: 63245986, 
        rank: 3312,
        image: "image/enemy/E3312.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [49],
        spec_value: {49:{rnd:100,hp:1.0e8}},
        stats: {health: 9e8, attack: 15000e4, agility: 9200e4, attack_speed: 1.2, defense: 7500e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "多孔冰晶", chance:0.07},
            //50D
        ],
    });
    enemy_templates["射击卫戍"] = new Enemy({
        name: "Shooting Garrison",
        description: "If only the laser could melt the ice and snow here……",
        xp_value: 63245986, 
        rank: 3313,
        image: "image/enemy/E3313.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5</b></span>",
        spec: [43],
        spec_value: {43:1e8},
        stats: {health: 57.6e8, attack: 14400e4, agility: 9600e4, attack_speed: 1.2, defense: 7200e4}, 
        loot_list: [
            {item_name: "史诗蓝宝石", chance:0.012},
            {item_name: "史诗红宝石", chance:0.030},
            {item_name: "冰原超流体", chance:0.06},
            //50D
        ],
    });
    enemy_templates["冰山石灵"] = new Enemy({
        name: "Iceberg Stone Spirit",
        description: "Finally something with more normal stats. Armored is so much more approachable than those that rush up and freeze you right at the start……yes, this is the bonus stage!",
        xp_value: 102334155, 
        rank: 3314,
        image: "image/enemy/E3314.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        spec: [1],
        stats: {health: 60, attack: 12250e4, agility: 10000e4, attack_speed: 1.4, defense: 8500e4}, 
        loot_list: [
            {item_name: "史诗红宝石", chance:0.036},
            {item_name: "蓝金锭", chance:1},
            {item_name: "秘银锭", chance:0.30},
            {item_name: "旋律合金锭", chance:0.06},
            //90D
        ],
    });
    enemy_templates["冰原老人"] = new Enemy({
        name: "Glacial Plain Elder",
        description: "Phew~ I'm going to stand in front of it and regen HP. Nobody stop me.",
        xp_value: 102334155, 
        rank: 3315,
        image: "image/enemy/E3315.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        spec: [5],
        stats: {health: 15.644e8, attack: 22000e4, agility: 10400e4, attack_speed: 1.3, defense: 4400e4}, 
        loot_list: [
            {item_name: "史诗红宝石", chance:0.036},
            {item_name: "玄冰果实", chance:0.0032},
            //90D
        ],
    });
    enemy_templates["冰原骸骨骑士"] = new Enemy({
        name: "Glacial Plain Skeleton Knight",
        description: "Yes, every area has its own Ice Spike Sword~ This is our pure white Glacial Plain.",
        xp_value: 102334155, 
        rank: 3316,
        image: "image/enemy/E3316.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        spec: [48],
        spec_value: {48:120e4},
        stats: {health: 13.6e8, attack: 17000e4, agility: 10800e4, attack_speed: 1.3, defense: 8500e4}, 
        loot_list: [
            {item_name: "史诗红宝石", chance:0.036},
            {item_name: "多孔冰晶", chance:0.13},
            //90D
        ],
    });
    
    //【LIFE CHANGE】
    // 20%↑
    //
    // 30%↓
    enemy_templates["探险者的怨恨"] = new Enemy({
        name: "Adventurer's Grudge", 
        description: "Time Lock? Its HP is way too thin... can it really survive until its second attack?", 
        xp_value: 102334155, 
        rank: 3401,
        image: "image/enemy/E3401.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [12],
        spec_value:{},
        tags: [],
        stats: {health: 2.7e8, attack: 39690e4, agility: 1.2e8, attack_speed: 1.7, defense:0e4}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.020},
            {item_name: "史诗绿宝石", chance:0.002},
            {item_name: "B4·能量核心", chance:0.4},
            //90D
        ],
    });
    enemy_templates["出芽橙茸战士"] = new Enemy({
        name: "Budding Orange Fluffy Warrior", 
        description: "Rainbow Assault (2/7)!! Budding alone is useless, holding a weapon alone is useless, but put them together... looks like a signature treasure!", 
        xp_value: 102334155, 
        rank: 3402,
        image: "image/enemy/E3402.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 6.6e8, attack: 1.85e8, agility: 1.3e8, attack_speed: 1.3, defense:1.25e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.020},
            {item_name: "史诗绿宝石", chance:0.002},
            {item_name: "镶晶盾牌", chance:0.02},
            {item_name: "冰原超流体", chance:0.04},
            //90D
        ],
    });
    enemy_templates["敌意猎兵"] = new Enemy({
        name: "Hostile Hunter", 
        description: "No different from the one just now, apart from having far less HP. The six that ganged up on you earlier were already the elite...", 
        xp_value: 102334155, 
        rank: 3403,
        image: "image/enemy/E3403.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 9.075e8, attack: 2.2e8, agility: 1.4e8, attack_speed: 1.3, defense:1.1e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.020},
            {item_name: "史诗绿宝石", chance:0.002},
            {item_name: "冰宫鳞片", chance:0.015},
            {item_name: "多孔冰晶", chance:0.045},
            //90D
        ],
    });
    enemy_templates["大眼霜冻鱼"] = new Enemy({
        name: "Big-Eyed Frost Fish", 
        description: "Sadly, the temperature is so low and the ice element so rampant that there's no lake to fish in here... the living fish have all crawled out!", 
        xp_value: 102334155, 
        rank: 3404,
        image: "image/enemy/E3404.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [50],
        spec_value:{50:361e4},
        tags: [],
        stats: {health: 33e8, attack: 1.84e8, agility: 1.6e8, attack_speed: 1.3, defense:1.0e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.020},
            {item_name: "史诗绿宝石", chance:0.002},
            {item_name: "冰宫鳞片", chance:0.03},
            //90D
        ],
    });
    enemy_templates["敌意女巫"] = new Enemy({
        name: "Hostile Witch", 
        description: "It's this one... not only is its Aura strong, it stacks too! That's just going too far!", 
        xp_value: 165580141, 
        rank: 3405,
        image: "image/enemy/E3405.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [0],
        spec_value:{},
        tags: [],
        stats: {health: 33e8, attack: 1.84e8, agility: 1.8e8, attack_speed: 1.3, defense:1.0e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "光环杖芯", chance:0.023},
            //160D
        ],
    });
    enemy_templates["出芽黄茸战士"] = new Enemy({
        name: "Budding Yellow Fluffy Warrior", 
        description: "Rainbow Assault (3/7)! How could a special ability ever compare to a well-trained... fluffy body?", 
        xp_value: 165580141, 
        rank: 3406,
        image: "image/enemy/E3406.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 2.1e8, attack: 3.2e8, agility: 2.0e8, attack_speed: 1.3, defense:1.6e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "镶晶盾牌", chance:0.04},
            {item_name: "冰原超流体", chance:0.06},
            //160D
        ],
    });
    enemy_templates["绝对低温能源"] = new Enemy({
        name: "Absolute-Zero Energy Source", 
        description: "Not only is its own temperature close to 0K, it also holds a lethal dose of ice element. One of these can neutralize dozens of [Nuclear Energy Sources]!", 
        xp_value: 165580141, 
        rank: 3407,
        image: "image/enemy/E3407.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [50,39],
        spec_value:{50:486e4,39:8.0e8},
        tags: [],
        stats: {health: 0.0001e8, attack: 0.0001e8, agility: 2.1e8, attack_speed: 1.3, defense:0.0001e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "冰原超流体", chance:0.1},
            {item_name: "万载冰髓锭", chance:0.01},
            //160D
        ],
    });
    enemy_templates["敌意骑士"] = new Enemy({
        name: "Hostile Knight", 
        description: "Long, long ago there was a monster that looked just like this in the [Yangang City] area... I remember the first commit, forgot everything in between, anyway — all together now! The internet is the best!", 
        xp_value: 165580141, 
        rank: 3408,
        image: "image/enemy/E3408.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 7.5e8, attack: 2.704e8, agility: 2.2e8, attack_speed: 1.3, defense:1.6e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "镶晶盾牌", chance:0.06},
            //160D
        ],
    });
    enemy_templates["出芽绿茸战士"] = new Enemy({
        name: "Budding Green Fluffy Warrior", 
        description: "Rainbow Assault (4/7)! It's clearly only a tiny bit stronger than the previous one...", 
        xp_value: 165580141, 
        rank: 3409,
        image: "image/enemy/E3409.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 15e8, attack: 4e8, agility: 2.2e8, attack_speed: 1.3, defense:1.8e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "镶晶盾牌", chance:0.03},
            {item_name: "光环杖芯", chance:0.02},
            //160D
        ],
    });
    enemy_templates["冰血除草者"] = new Enemy({
        name: "Ice-Blooded Weeder", 
        description: "A blood-boiling combo, with a 108 billion (crossed out) 48 billion execution threshold! Though thanks to the RPG mechanics, the Ice Seal + Sacred Array combo is gone anyway.", 
        xp_value: 165580141, 
        rank: 3410,
        image: "image/enemy/E3410.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [5,42,49],
        spec_value:{49:{rnd:300,hp:1.6e8}},
        tags: [],
        stats: {health: 26.7e8, attack: 3.5e8, agility: 2.3e8, attack_speed: 1.0, defense:0.9e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "光环杖芯", chance:0.02},
            {item_name: "冰宫鳞片", chance:0.03},
            //160D
        ],
    });
    enemy_templates["夹击卫戍"] = new Enemy({
        name: "Pincer Garrison", 
        description: "Turns out it's from the same series. Your laser-wielding brother is a fair way from here...", 
        xp_value: 165580141, 
        rank: 3411,
        image: "image/enemy/E3411.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 18e8, attack: 2.8e8, agility: 2.4e8, attack_speed: 1.4, defense:1.5e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "冰宫鳞片", chance:0.03},
            {item_name: "B4·能量核心", chance:0.40},
            //160D
        ],
    });
    enemy_templates["敌意傀儡"] = new Enemy({
        name: "Hostile Golem", 
        description: "Come to think of it, isn't the Frigid Ice Palace a little too hostile? So many guys with the [Hostile] prefix!", 
        xp_value: 165580141, 
        rank: 3412,
        image: "image/enemy/E3412.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 2.6508e8, attack: 3.1e8, agility: 2.5e8, attack_speed: 1.4, defense:1.9e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "B4·能量核心", chance:0.40},
            {item_name: "镶晶盾牌", chance:0.04},
            //160D
        ],
    });
    enemy_templates["冰兽龙龙"] = new Enemy({
        name: "Ice Beast Dragonling", 
        description: "A dragon subspecies with an extremely low body temperature that can breathe frost.", 
        xp_value: 267914296, 
        rank: 3413,
        image: "image/enemy/E3413.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [50],
        spec_value:{50:616e4},
        tags: [],
        stats: {health: 19.8e8, attack: 3.7e8, agility: 2.7e8, attack_speed: 1.3, defense:2.2e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.008},
            {item_name: "史诗绿宝石", chance:0.020},
            {item_name: "冰宫鳞片", chance:0.09},
            //280D
        ],
    });
    enemy_templates["雪茸茸战士"] = new Enemy({
        name: "Snow Fluffy Warrior", 
        description: "Dual-wielding! Left sword: high damage~ Right sword: damage high!", 
        xp_value: 165580141, 
        rank: 3414,
        image: "image/enemy/E3414.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 12e8, attack: 4e8, agility: 2.8e8, attack_speed: 3.0, defense:0.0e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "镶晶盾牌", chance:0.03},
            {item_name: "多孔冰晶", chance:0.09},
            //160D
        ],
    });
    enemy_templates["大教内门弟子"] = new Enemy({
        name: "Grand Temple Inner Disciple", 
        description: "After the Far Path comes something rivaling a 10th-turn Chaos... sorry, wrong channel. This Grand Temple is obviously a lot smaller than the scrambled-egg one...", 
        xp_value: 165580141, 
        rank: 3415,
        image: "image/enemy/E3415.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 14.4e8, attack: 2.8e8, agility: 2.6e8, attack_speed: 1.3, defense:2.1e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.016},
            {item_name: "史诗绿宝石", chance:0.008},
            {item_name: "光环杖芯", chance:0.05},
            //160D
        ],
    });
    enemy_templates["敌意美杜莎"] = new Enemy({
        name: "Hostile Medusa", 
        description: "One glare turns an Earth Rank cultivator to stone. But against mid-Sky Rank fighters and above, a trick like that yields only marginal gains.", 
        xp_value: 267914296, 
        rank: 3416,
        image: "image/enemy/E3416.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [0,8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 14.7e8, attack: 1.0e8, agility: 2.4e8, attack_speed: 1.3, defense:2.0e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.008},
            {item_name: "史诗绿宝石", chance:0.020},
            {item_name: "冰宫鳞片", chance:0.10},
            //280D
        ],
    });
    enemy_templates["敌意巫师"] = new Enemy({
        name: "Hostile Wizard", 
        description: "Stacking armor, check! This wizard is clearly super strong yet overly cautious — not that it helps.", 
        xp_value: 267914296, 
        rank: 3417,
        image: "image/enemy/E3417.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 27e8, attack: 3.3e8, agility: 2.7e8, attack_speed: 1.3, defense:2.3e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.008},
            {item_name: "史诗绿宝石", chance:0.020},
            {item_name: "光环杖芯", chance:0.08},
            //280D
        ],
    });
    enemy_templates["出芽青茸战士"] = new Enemy({
        name: "Budding Cyan Fluffy Warrior", 
        description: "Compared to the dual-wielder, this one is closer to the so-called defense-kill strategy. 280 million defense is enough to tower over the rest... except for those Ice Seal and Frostbite mechanic monsters!", 
        xp_value: 267914296, 
        rank: 3418,
        image: "image/enemy/E3418.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 7.5e8, attack: 4.2e8, agility: 3.2e8, attack_speed: 1.3, defense:2.8e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.008},
            {item_name: "史诗绿宝石", chance:0.020},
            {item_name: "冰原超流体", chance:0.12},
            {item_name: "镶晶盾牌", chance:0.08},
            //280D
        ],
    });enemy_templates["自爆步兵"] = new Enemy({
        name: "Self-Destruct Infantry", 
        description: "All units~ Banzai! This time they're packing the ultra-powerful Absolute Zero Flash-Freeze ammo!", 
        xp_value: 267914296, 
        rank: 3419,
        image: "image/enemy/E3419.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [36],
        spec_value:{},
        tags: [],
        stats: {health: 21.675e8, attack: 3.8e8, agility: 3.6e8, attack_speed: 1.3, defense:3.2e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.008},
            {item_name: "史诗绿宝石", chance:0.020},
            {item_name: "玄冰果实", chance:0.01},
            {item_name: "玄冰果实·觉醒", chance:0.001},
            //280D
        ],
    });
    enemy_templates["敌意老人"] = new Enemy({
        name: "Hostile Elder", 
        description: "[Ad space for rent]: urgently seeking a Suppression joke for this slot~", 
        xp_value: 267914296, 
        rank: 3420,
        image: "image/enemy/E3420.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [5],
        spec_value:{},
        tags: [],
        stats: {health: 32.67e8, attack: 4.5e8, agility: 3.9e8, attack_speed: 1.4, defense:3.0e8}, //血量30%
        loot_list: [
            {item_name: "史诗红宝石", chance:0.008},
            {item_name: "史诗绿宝石", chance:0.020},
            {item_name: "B4·能量核心", chance:0.5},
            {item_name: "多孔冰晶", chance:0.15},
            //280D
        ],
    });

    
    //【LIFE CHANGE】
    // 30%↑
    //
    // 40%↓

    enemy_templates["大门派先锋"] = new Enemy({
        name: "Major Sect Vanguard", 
        description: "If they throw all their vanguards into a slow-light black hole of a place like this, that sect is probably not far from dead...", 
        xp_value: 267914296, 
        rank: 3501,
        image: "image/enemy/E3501.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [34],
        spec_value:{},
        tags: [],
        stats: {health: 17.6e8, attack: 4.8e8, agility: 4.4e8, attack_speed: 1.3, defense:3.2e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.025},
            {item_name: "水素晶体", chance:0.025},
            //280D
        ],
    });
    enemy_templates["水牢雪怪"] = new Enemy({
        name: "Water Prison Yeti", 
        description: "Does it really not melt... maybe it has a frigid engine cycle built into its body?", 
        xp_value: 267914296, 
        rank: 3502,
        image: "image/enemy/E3502.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 51.2e8, attack: 5.2e8, agility: 4.5e8, attack_speed: 1.3, defense:3.0e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.025},
            {item_name: "多孔冰晶", chance:0.36},
            //280D
        ],
    });
    enemy_templates["水牢花妖"] = new Enemy({
        name: "Water Prison Flower Fiend", 
        description: "Good thing this is a transcendent world — even without oxygen, the roots won't rot!", 
        xp_value: 267914296, 
        rank: 3503,
        image: "image/enemy/E3503.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 51.2e8, attack: 5.2e8, agility: 4.6e8, attack_speed: 1.3, defense:3.0e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.025},
            {item_name: "虹彩凝胶", chance:0.025},
            //280D
        ],
    });
    enemy_templates["成熟期蛟龙"] = new Enemy({
        name: "Mature Flood Dragon", 
        description: "Neither an earth dragon nor a flying dragon; with impure bloodline, this is as far as it goes...", 
        xp_value: 267914296, 
        rank: 3504,
        image: "image/enemy/E3504.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 30e8, attack: 5.5e8, agility: 4.8e8, attack_speed: 1.1, defense:3.5e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.025},
            {item_name: "冰宫鳞片", chance:0.09},
            //280D
        ],
    });
    enemy_templates["出芽蓝茸战士"] = new Enemy({
        name: "Budding Blue Fluffy Warrior", 
        description: "Rainbow Assault (6/7). Where did all these extra abilities suddenly come from!", 
        xp_value: 267914296, 
        rank: 3505,
        image: "image/enemy/E3505.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [4],
        spec_value:{},
        tags: [],
        stats: {health: 58e8, attack: 5.3e8, agility: 5.0e8, attack_speed: 2.9, defense:2.6e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.025},
            {item_name: "虹彩凝胶", chance:0.03},
            //280D
        ],
    });
    enemy_templates["燕岗迷途强者"] = new Enemy({
        name: "Yangang Lost Powerhouse", 
        description: "Song of the Lost Star — but even getting lost together, this is way too far. Did it hook the Ice Pillar Fish King...?", 
        xp_value: 267914296, 
        rank: 3506,
        image: "image/enemy/E3506.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [5],
        spec_value:{},
        tags: [],
        stats: {health: 28.9e8, attack: 6.225e8, agility: 5.2e8, attack_speed: 1.3, defense:3.125e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.025},
            {item_name: "紫色刀币", chance:0.3},
            //280D
        ],
    });
    enemy_templates["水牢嗜血哥布林"] = new Enemy({
        name: "Water Prison Bloodthirsty Goblin", 
        description: "A seven-character title. Pretty much the longest name apart from Baifang [Wild Beast Forest ver.][BOSS].<br>(PS: half-width counts as half, so Ship Core B6 [BOSS] is also seven characters~", 
        xp_value: 267914296, 
        rank: 3507,
        image: "image/enemy/E3507.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [49],
        spec_value:{49:{rnd:200,hp:3e8}},
        tags: [],
        stats: {health: 60e8, attack: 5.1e8, agility: 5.0e8, attack_speed: 1.3, defense:2.55e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.025},
            {item_name: "光环杖芯", chance:0.11},
            //280D
        ],
    });
    enemy_templates["识灵水藻"] = new Enemy({
        name: "Sentient Algae", 
        description: "Seems to be a spirit with very little presence. In a high-damage swarm, spirits aren't anything special either, are they?", 
        xp_value: 433494437, 
        rank: 3508,
        image: "image/enemy/E3508.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [27,21],
        spec_value:{21:6.0e8},
        tags: [],
        stats: {health: 132e8, attack: 5.8e8, agility: 5.2e8, attack_speed: 1.3, defense:3.4e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.012},
            {item_name: "传说黄宝石", chance:0.006},
            {item_name: "B7·能量核心", chance:0.045},
            //500D
        ],
    });
    enemy_templates["徘徊的紫乌"] = new Enemy({
        name: "Wandering Purple Crow", 
        description: "Budding Purple Fluffy? Don't think nobody recognizes you just because you put on a hat.", 
        xp_value: 433494437, 
        rank: 3509,
        image: "image/enemy/E3509.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [19],
        tags: [],
        stats: {health: 62.28e8, attack: 5.2e8, agility: 4.5e8, attack_speed: 1.4, defense:4.1e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.012},
            {item_name: "传说黄宝石", chance:0.006},
            {item_name: "水素晶体", chance:0.02},
            {item_name: "虹彩凝胶", chance:0.02},
            //500D
        ],
    });
    enemy_templates["夜巡傀儡"] = new Enemy({
        name: "Night Patrol Golem", 
        description: "Wait, the Water Prison shouldn't have day and night... if you could see the sky, there'd be no way to keep anyone locked up.", 
        xp_value: 433494437, 
        rank: 3510,
        image: "image/enemy/E3510.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [18],
        spec_value:{18:100e12},
        tags: [],
        stats: {health: 64e8, attack: 6.2e8, agility: 5.4e8, attack_speed: 1.3, defense:4.2e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.012},
            {item_name: "传说黄宝石", chance:0.006},
            {item_name: "宇宙币", chance:0.0005},
            //500D
        ],
    });
    enemy_templates["水猫茸茸"] = new Enemy({
        name: "Water Cat Fluffy", 
        description: "An Aura Fluffy with a high ceiling but a gentle temperament. Maybe this is what a Water-Dissolving Fluffy grows into?", 
        xp_value: 433494437, 
        rank: 3511,
        image: "image/enemy/E3511.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [11],
        tags: [],
        stats: {health: 84.64e8, attack: 5.75e8, agility: 5.6e8, attack_speed: 1.3, defense:4.5e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.012},
            {item_name: "传说黄宝石", chance:0.006},
            {item_name: "B7·能量核心", chance:0.08},
            //500D
        ],
    });
    enemy_templates["徘徊的骸骨"] = new Enemy({
        name: "Wandering Skeleton", 
        description: "You got lost too? Guess there's definitely more than one Ice Pillar Fish King~ Wait, can skeletons fish?", 
        xp_value: 433494437, 
        rank: 3512,
        image: "image/enemy/E3512.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 160e8, attack: 6.3e8, agility: 6.0e8, attack_speed: 1.3, defense:3.7e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.012},
            {item_name: "传说黄宝石", chance:0.006},
            {item_name: "水素晶体", chance:0.05},
            //500D
        ],
    });
    enemy_templates["水牢骨角茸茸"] = new Enemy({
        name: "Water Prison Bone-Horn Fluffy", 
        description: "So many kinds of Fluffies~ Not surprising — the easiest thing to build is a ring circuit, and the life it produces is a Fluffy.", 
        xp_value: 433494437, 
        rank: 3513,
        image: "image/enemy/E3513.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 140e8, attack: 6.4e8, agility: 6.4e8, attack_speed: 1.3, defense:4.9e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.012},
            {item_name: "传说黄宝石", chance:0.006},
            {item_name: "冰原超流体", chance:0.2},
            {item_name: "虹彩凝胶", chance:0.03},
            //500D
        ],
    });
    enemy_templates["水牢石灵"] = new Enemy({
        name: "Water Prison Stone Spirit", 
        description: "Would a high-HP Stalwart monster be a problem later? The multiplier is already at 40%...", 
        xp_value: 433494437, 
        rank: 3514,
        image: "image/enemy/E3514.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 39.6, attack: 10.0e8, agility: 6.8e8, attack_speed: 1.3, defense:8.0e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.006},
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "万载冰髓锭", chance:0.25},
            //500D
        ],
    });
    enemy_templates["仙旅城强战士"] = new Enemy({
        name: "Xianlü City Strong Warrior", 
        description: "Shenglü City has fallen, and what greets us is... Xianlü City? When do we get Acyl Chloride City lol", 
        xp_value: 433494437, 
        rank: 3515,
        image: "image/enemy/E3515.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 153.76e8, attack: 9.0e8, agility: 7.0e8, attack_speed: 1.3, defense:4.5e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.006},
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "光环杖芯", chance:0.15},
            //500D
        ],
    });
    enemy_templates["城主府队长"] = new Enemy({
        name: "City Lord Mansion Captain", 
        description: "The City Lord Mansion's standard issue is a white uniform and skull mask, but after centuries in the Water Prison, this uniform has been dyed blue by the water element.", 
        xp_value: 433494437, 
        rank: 3516,
        image: "image/enemy/E3516.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [7],
        tags: [],
        stats: {health: 179.56e8, attack: 9.9e8, agility: 7.2e8, attack_speed: 1.3, defense:4.4e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.006},
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "水素晶体", chance:0.06},
            //500D
        ],
    });
    enemy_templates["火箭卫戍"] = new Enemy({
        name: "Rocket Garrison", 
        description: "Keeping its red coat in a place where everything is blue is proof of strength in itself.", 
        xp_value: 433494437, 
        rank: 3517,
        image: "image/enemy/E3517.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7</b></span>",
        size: "small",
        spec: [35],
        spec_value: {35:10e8},
        tags: [],
        stats: {health: 144e8, attack: 12.9e8, agility: 7.6e8, attack_speed: 1.3, defense:6.9e8}, //血量40%
        loot_list: [
            {item_name: "史诗绿宝石", chance:0.006},
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "B7·能量核心", chance:0.09},
            //500D
        ],
    });
    enemy_templates["小门派长老"] = new Enemy({
        name: "Minor Sect Elder", 
        description: "The elder's been gone so long — is the sect still okay...? All realm and no real power, like a plump ball of XP.", 
        xp_value: 701408733, 
        rank: 3518,
        image: "image/enemy/E3518.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 144e8, attack: 7.5e8, agility: 7.2e8, attack_speed: 1.3, defense:5.5e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "冰原超流体", chance:0.2},
            {item_name: "多孔冰晶", chance:0.2},
            //900D
        ],
    });
    enemy_templates["水牢幽暗人形"] = new Enemy({
        name: "Water Prison Gloom Humanoid", 
        description: "You might not be able to tell here, but it has truly merged with its surroundings. Neko can't see those huge damage numbers...", 
        xp_value: 701408733, 
        rank: 3519,
        image: "image/enemy/E3519.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 30e8, attack: 5.25e8, agility: 7.2e8, attack_speed: 1.3, defense:5.25e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "水素晶体", chance:0.10},
            //900D
        ],
    });
    enemy_templates["出芽紫茸战士"] = new Enemy({
        name: "Budding Purple Fluffy Warrior", 
        description: "Rainbow Assault (7/7). Aren't you falling a little behind?", 
        xp_value: 701408733, 
        rank: 3520,
        image: "image/enemy/E3520.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [16],
        tags: [],
        stats: {health: 39e8, attack: 9.9e8, agility: 7.6e8, attack_speed: 1.3, defense:6.3e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "虹彩凝胶", chance:0.08},
            //900D
        ],
    });
    enemy_templates["星月幻术师"] = new Enemy({
        name: "Star-Moon Illusionist", 
        description: "A powerful mage with three modes: buff, heal, and attack.", 
        xp_value: 701408733, 
        rank: 3521,
        image: "image/enemy/E3521.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [0,11,31],
        tags: [],
        stats: {health: 39e8, attack: 11.5e8, agility: 8.0e8, attack_speed: 1.3, defense:7.2e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "虹彩凝胶", chance:0.04},
            {item_name: "光环杖芯", chance:0.15},
            //900D
        ],
    });
    enemy_templates["绿皮怪物"] = new Enemy({
        name: "Green-Skinned Monster", 
        description: "Hey, hey, this one's a bit lazy... do berserkers have no rights?", 
        xp_value: 701408733, 
        rank: 3522,
        image: "image/enemy/E3522.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 127.2e8, attack: 13.2e8, agility: 8.4e8, attack_speed: 1.3, defense:5.5e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "B7·能量核心", chance:0.12},
            //900D
        ],
    });
    enemy_templates["魔化枭蝎"] = new Enemy({
        name: "Demonized Owl Scorpion", 
        description: "This magic seems a bit strong. Stats super-enhanced, and every skill retained.", 
        xp_value: 701408733, 
        rank: 3523,
        image: "image/enemy/E3523.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [22,16],
        tags: [],
        stats: {health: 120e8, attack: 13.3e8, agility: 9.2e8, attack_speed: 1.3, defense:8.0e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "虹彩凝胶", chance:0.10},
            //900D
        ],
    });
    enemy_templates["古龙幼崽"] = new Enemy({
        name: "Ancient Dragon Hatchling", 
        description: "Neko's dragon ranking: Flood Dragon << Earth Dragon < Flying Dragon << Ancient Dragon.", 
        xp_value: 701408733, 
        rank: 3524,
        image: "image/enemy/E3524.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 57.6e8, attack: 9.9e8, agility: 8.8e8, attack_speed: 1.3, defense:7.1e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "水素晶体", chance:0.12},
            //900D
        ],
    });
    enemy_templates["血杀殿余孽"] = new Enemy({
        name: "Blood Slaughter Hall Remnant", 
        description: "This organization is pretty strong... though the Blood Slaughter Hall's arcane arts and the Water Prison's rules do make a good pair.", 
        xp_value: 701408733, 
        rank: 3525,
        image: "image/enemy/E3525.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [19],
        tags: [],
        stats: {health: 124e8, attack: 12.1e8, agility: 8.5e8, attack_speed: 1.3, defense:4.0e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.015},
            {item_name: "传说蓝宝石", chance:0.006},
            {item_name: "宇宙币", chance:0.001},
            //900D
        ],
    });
    enemy_templates["城主府骨干"] = new Enemy({
        name: "City Lord Mansion Backbone", 
        description: "A backbone in the literal sense. Did the City Lord Mansion staff sign some kind of Stellaris-style lifetime employment contract? Still belonging to the Mansion even in this state.", 
        xp_value: 1134903170, 
        rank: 3526,
        image: "image/enemy/E3526.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 ++</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 133.2e8, attack: 14.6e8, agility: 10.5e8, attack_speed: 1.3, defense:9.6e8}, //血量40%
        loot_list: [
            {item_name: "传说黄宝石", chance:0.006},
            {item_name: "传说蓝宝石", chance:0.015},
            {item_name: "冰原超流体", chance:0.3},
            {item_name: "光环杖芯", chance:0.15},
            //900D
        ],
    });
    enemy_templates["奇异菇菇"] = new Enemy({
        name: "Peculiar Mushroom", 
        description: "You've entered the illusion, but the fight goes on! Come to think of it, you can actually bring outside equipment in here.", 
        xp_value: 701408733, 
        rank: 3601,
        image: "image/enemy/E3601.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 150e8, attack: 15.4e8, agility: 12.0e8, attack_speed: 1.3, defense:8.9e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传承水晶·绿", chance:0.015},
            //900D
        ],
    });
    enemy_templates["幻境掌灯人"] = new Enemy({
        name: "Illusion Lamplighter", 
        description: "Hey, hey, the version got updated! There's light everywhere here — what are you even for?", 
        xp_value: 701408733, 
        rank: 3602,
        image: "image/enemy/E3602.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 72e8, attack: 16.1e8, agility: 13e8, attack_speed: 1.3, defense:13.5e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传承水晶·蓝", chance:0.012},
            //900D
        ],
    });
    enemy_templates["蓝皮怪物"] = new Enemy({
        name: "Blue-Skinned Monster", 
        description: "Same table as the Green-Skinned Monster! This one's just as lazy as that thing.", 
        xp_value: 701408733, 
        rank: 3603,
        image: "image/enemy/E3603.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 90e8, attack: 17.2e8, agility: 14.0e8, attack_speed: 1.3, defense:10.5e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传承水晶·橙", chance:0.022},
            //900D
        ],
    });
    enemy_templates["幻境通识者"] = new Enemy({
        name: "Illusion Scholar", 
        description: "A bow tie on his chest, but he looks weighed down by worries. Don't tell me he stole those clothes...", 
        xp_value: 1134903170, 
        rank: 3604,
        image: "image/enemy/E3604.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [18],
        spec_value:{18:400e12},
        tags: [],
        stats: {health: 440e8, attack: 17.7e8, agility: 16.0e8, attack_speed: 1.3, defense:12.5e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·白", chance:0.027},
            //1.6B
        ],
    });
    enemy_templates["火烈茸茸"] = new Enemy({
        name: "Blazing Fluffy", 
        description: "It can still poison at high temperatures. Just needs to out-defend Neko~ (But if you're reading this, it failed!)", 
        xp_value: 1134903170, 
        rank: 3605,
        image: "image/enemy/E3605.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 16e8, attack: 35e8, agility: 17.0e8, attack_speed: 1.3, defense:17.5e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·橙", chance:0.04},
            //1.6B
        ],
    });
    enemy_templates["幻境翠绿行者"] = new Enemy({
        name: "Illusion Emerald Wanderer", 
        description: "The Blue Hat Wanderer is always imitated, but at 400% HP it has never been surpassed.", 
        xp_value: 1134903170, 
        rank: 3606,
        image: "image/enemy/E3606.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [3],
        tags: [],
        stats: {health: 16e8, attack: 22.5e8, agility: 18.0e8, attack_speed: 1.3, defense:14.0e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·绿", chance:0.026},
            //1.6B
        ],
    });
    enemy_templates["风尘的窃贼"] = new Enemy({
        name: "Dusty Thief", 
        description: "Chase Light...? If you can break the Blazing Fluffy's defense, you're probably near 2 billion ATK/DEF yourself.", 
        xp_value: 1134903170, 
        rank: 3607,
        image: "image/enemy/E3607.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [40],
        tags: [],
        stats: {health: 288e8, attack: 20e8, agility: 19.0e8, attack_speed: 1.3, defense:14.8e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·白", chance:0.033},
            //1.6B
        ],
    });
    enemy_templates["深邃级魔法师"] = new Enemy({
        name: "Abyssal Mage", 
        description: "Abandoned its day job — Magic Attack. A disgrace to mages! Definitely counts! This is the price of deep♂dark♂fantasy.", 
        xp_value: 1134903170, 
        rank: 3608,
        image: "image/enemy/E3608.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [20,49],
        spec_value:{49:{rnd:200,hp:8e8}},
        tags: [],
        stats: {health: 288e8, attack: 22e8, agility: 20e8, attack_speed: 1.3, defense:11.0e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·粉", chance:0.013},
            //1.6B
        ],
    });
    enemy_templates["荒野守尸人"] = new Enemy({
        name: "Wilderness Corpse Warden", 
        description: "Skeletons guarding corpses — are they forming a Minecraft squad? Add a creeper, a spider and an enderman and start a band...", 
        xp_value: 1134903170, 
        rank: 3609,
        image: "image/enemy/E3609.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 360e8, attack: 25.6e8, agility: 21.0e8, attack_speed: 1.3, defense:16.0e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·白", chance:0.037},
            //1.6B
        ],
    });
    enemy_templates["幻境火蝶"] = new Enemy({
        name: "Illusion Fire Butterfly", 
        description: "You've rescued the princess! You may stop here and consider the game \"cleared\", or you may choose to continue... wrong channel. The princess doesn't have red wings...", 
        xp_value: 1134903170, 
        rank: 3610,
        image: "image/enemy/E3610.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 109.6e8, attack: 27e8, agility: 22.0e8, attack_speed: 1.3, defense:16.0e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·橙", chance:0.045},
            //1.6B
        ],
    });
    enemy_templates["出芽粉茸战士"] = new Enemy({
        name: "Budding Pink Fluffy Warrior", 
        description: "Rainbow Assault (8/7). Did we miscount from the very start...?", 
        xp_value: 1134903170, 
        rank: 3611,
        image: "image/enemy/E3611.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [23],
        tags: [],
        stats: {health: 81e8, attack: 24.01e8, agility: 23.0e8, attack_speed: 1.3, defense:18.0e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·粉", chance:0.015},
            //1.6B
        ],
    });
    enemy_templates["凶恶的金乌"] = new Enemy({
        name: "Vicious Golden Crow", 
        description: "I, Sayuki, hereby swear! I will never mistype crow as horse like last time!", 
        xp_value: 1836311903, 
        rank: 3612,
        image: "image/enemy/E3612.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [19],
        tags: [],
        stats: {health: 270.4e8, attack: 24e8, agility: 21.5e8, attack_speed: 1.3, defense:20.8e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.004},
            {item_name: "传说红宝石", chance:0.010},
            {item_name: "传承水晶·蓝", chance:0.02},
            {item_name: "传承水晶·绿", chance:0.02},
            //2.8B
        ],
    });
    enemy_templates["幻境血魔"] = new Enemy({
        name: "Illusion Blood Demon", 
        description: "A life form split off from a single drop of the Blood Demon Sea. Only late-Stage 7 in power, but with immense vitality.", 
        xp_value: 1836311903, 
        rank: 3613,
        image: "image/enemy/E3613.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [37],
        tags: [],
        stats: {health: 440e8, attack: 18.8e8, agility: 25.0e8, attack_speed: 1.3, defense:13.5e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.004},
            {item_name: "传说红宝石", chance:0.010},
            {item_name: "传承水晶·橙", chance:0.07},
            //2.8B
        ],
    });
    enemy_templates["窥秘商人"] = new Enemy({
        name: "Secret-Peeping Merchant", 
        description: "Looks cunning at a glance. Did a Shadow Nightmare reincarnate here?", 
        xp_value: 1836311903, 
        rank: 3614,
        image: "image/enemy/E3614.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 704e8, attack: 30e8, agility: 26.0e8, attack_speed: 1.3, defense:20e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.004},
            {item_name: "传说红宝石", chance:0.010},
            {item_name: "传承水晶·粉", chance:0.01},
            {item_name: "传承水晶·白", chance:0.03},
            //2.8B
        ],
    });
    enemy_templates["燕岗领独行侠"] = new Enemy({
        name: "Yangang Territory Lone Wolf", 
        description: "A cornered lost powerhouse stumbles into the Water Prison and comprehends Domain Stage 3 through slaughter... what a great story. Too bad this barrier isn't a true place of inheritance.", 
        xp_value: 1836311903, 
        rank: 3615,
        image: "image/enemy/E3615.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 140e8, attack: 35e8, agility: 27.0e8, attack_speed: 1.3, defense:0e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.004},
            {item_name: "传说红宝石", chance:0.010},
            {item_name: "传承水晶·绿", chance:0.035},
            //2.8B
        ],
    });
    enemy_templates["幻境飞蛾"] = new Enemy({
        name: "Illusion Moth", 
        description: "Is something off here? Everyone above and below is peak Stage 8, and you're only early Stage 8...", 
        xp_value: 1134903170, 
        rank: 3616,
        image: "image/enemy/E3616.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 320e8, attack: 21e8, agility: 17.0e8, attack_speed: 1.3, defense:12e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.010},
            {item_name: "传说红宝石", chance:0.004},
            {item_name: "传承水晶·蓝", chance:0.022},
            //1.6B
        ],
    });
    enemy_templates["幻境石灵"] = new Enemy({
        name: "Illusion Stone Spirit", 
        description: "If the HP multiplier keeps climbing like this, won't these rock monsters become a problem sooner or later? The inner lining's A.mul will protect everyone!", 
        xp_value: 1836311903, 
        rank: 3617,
        image: "image/enemy/E3617.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 96, attack: 28.8e8, agility: 28.0e8, attack_speed: 1.3, defense:24e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.004},
            {item_name: "传说红宝石", chance:0.010},
            {item_name: "传承水晶·蓝", chance:0.044},
            //2.8B
        ],
    });
    enemy_templates["磐石蜘蛛"] = new Enemy({
        name: "Boulder Spider", 
        description: "Spiders are absolutely the strongest Wild Beasts. High-percentage, uncapped healing every round.", 
        xp_value: 1836311903, 
        rank: 3618,
        image: "image/enemy/E3618.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 +</b></span>",
        size: "small",
        spec: [31],
        tags: [],
        stats: {health: 409.6e8, attack: 33e8, agility: 29.0e8, attack_speed: 1.3, defense:22e8}, //血量40%
        loot_list: [
            {item_name: "传说蓝宝石", chance:0.004},
            {item_name: "传说红宝石", chance:0.010},
            {item_name: "传承水晶·白", chance:0.08},
            //2.8B
        ],
    });

    
    //【LIFE CHANGE】
    // 40%↑
    //
    // 50%↓

    enemy_templates["心魔"] = new Enemy({
        name: "Inner Demon", 
        description: "Has the same weakness as the BOSS-class one. If you can kill four, you can kill it!", 
        xp_value: 2971215073, 
        rank: 3701,
        image: "image/enemy/E3701.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [52,33,53],
        spec_value:{33:13},
        tags: [],
        stats: {health: 2222e8, attack: 56.78e8, agility: 30e8, attack_speed: 1.0, defense:1e4}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "天空级魂魄", chance:0.023},
            //5B
        ],
    });
    enemy_templates["燕岗辉煌佣兵"] = new Enemy({
        name: "Yangang Glorious Mercenary", 
        description: "I am the pinnacle of Blue Jade professionals! Who can kill me? Who dares kill me?", 
        xp_value: 2971215073, 
        rank: 3702,
        image: "image/enemy/E3702.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 ++</b></span>",
        size: "small",
        spec: [6],
        tags: [],
        stats: {health: 440e8, attack: 36e8, agility: 32e8, attack_speed: 1.5, defense:22e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "传承水晶·白", chance:0.05},
            {item_name: "传承水晶·橙", chance:0.062},
            //5B
        ],
    });
    enemy_templates["地宫虫将"] = new Enemy({
        name: "Dungeon Bug General", 
        description: "From Soldier to General, the stats went up five orders of magnitude... has the [Dungeon Bug Calamity] reached immortal-deity level?", 
        xp_value: 2971215073, 
        rank: 3703,
        image: "image/enemy/E3703.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 ++</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1100e8, attack: 38e8, agility: 34e8, attack_speed: 1.4, defense:20e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "传承水晶·粉", chance:0.02},
            {item_name: "天空级魂魄", chance:0.012},
            //5B
        ],
    });
    enemy_templates["地宫不眠者"] = new Enemy({
        name: "Dungeon Sleepless One", 
        description: "So staying up all night lets you enter someone else's inner-demon illusion! Weird knowledge acquired.", 
        xp_value: 2971215073, 
        rank: 3704,
        image: "image/enemy/E3704.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 ++</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 250e8, attack: 55e8, agility: 36e8, attack_speed: 1.4, defense:27.5e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "天空级魂魄", chance:0.025},
            //5B
        ],
    });
    enemy_templates["地下焚天火"] = new Enemy({
        name: "Underground Sky-Burning Fire", 
        description: "Hits really hard! But its life is like a candle in the wind... a bonfire in a typhoon? Either way, easily snuffed out.", 
        xp_value: 2971215073, 
        rank: 3705,
        image: "image/enemy/E3705.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 75e8, attack: 90e8, agility: 38e8, attack_speed: 1.4, defense:35e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "天空级魂魄", chance:0.026},
            //5B
        ],
    });
    
    enemy_templates["燕岗城卫队长"] = new Enemy({
        name: "Yangang City Guard Captain", 
        description: "So you're the punk who stationed the Stalwart guys next to the Aura monsters?", 
        xp_value: 2971215073, 
        rank: 3706,
        image: "image/enemy/E3706.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 ++</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 160, attack: 44.44e8, agility: 40e8, attack_speed: 1.4, defense:0e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "传承水晶·粉", chance:0.02},
            {item_name: "天空级魂魄", chance:0.012},
            //5B
        ],
    });

    enemy_templates["秘境荧光帕芙"] = new Enemy({
        name: "Secret Realm Glowing Paf", 
        description: "Is this the shiny variant everyone's been catching lately?", 
        xp_value: 2971215073, 
        rank: 3707,
        image: "image/enemy/E3707.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 320e8, attack: 32e8, agility: 42e8, attack_speed: 1.4, defense:32e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "传承水晶·白", chance:0.06},
            {item_name: "传承水晶·橙", chance:0.06},
            //5B
        ],
    });
    enemy_templates["秘境闪耀精灵"] = new Enemy({
        name: "Secret Realm Shining Spirit", 
        description: "Even brighter! Illusion... wait, this is an illusion realm, and it's the first enemy with that trait?", 
        xp_value: 2971215073, 
        rank: 3708,
        image: "image/enemy/E3708.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [13,27],
        tags: [],
        stats: {health: 344.45e8, attack: 49e8, agility: 44e8, attack_speed: 1.4, defense:33e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "传承水晶·粉", chance:0.05},
            //5B
        ],
    });
    enemy_templates["喵咕啦"] = new Enemy({
        name: "Meowgula", 
        description: "How does this creature mimic big sis's appearance... clothes can be imitated, but what about the skin?", 
        xp_value: 2971215073, 
        rank: 3709,
        image: "image/enemy/E3709.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [21],
        spec_value:{21:60e8},
        tags: [],
        stats: {health: 555.5e8, attack: 1e4, agility: 46e8, attack_speed: 1.4, defense:37.5e8}, //血量50%(x)
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "紫晶碎片", chance:0.018},
            //5B
        ],
    });
    enemy_templates["残雪灵阵"] = new Enemy({
        name: "Lingering Snow Spirit Array", 
        description: "Legend says that in a timeline where witch power ran rampant, many Lingering Snow Spirit Arrays were released into the Underground Palace. Thankfully, no such thing here.", 
        xp_value: 2971215073, 
        rank: 3710,
        image: "image/enemy/E3710.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [11],
        tags: [],
        stats: {health: 1e4, attack: 1e4, agility: 48e8, attack_speed: 1.4, defense:42e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "紫晶碎片", chance:0.020},
            //5B
        ],
    });
    enemy_templates["晓雪魅蝠"] = new Enemy({
        name: "Dawn Snow Specter Bat", 
        description: "Adding 'Dawn' to the name really does sound cooler! A nasty bat that gains HP the more you hit it...", 
        xp_value: 2971215073, 
        rank: 3711,
        image: "image/enemy/E3711.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [31],
        tags: [],
        stats: {health: 451.25e8, attack: 52e8, agility: 50e8, attack_speed: 1.4, defense:36e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.008},
            {item_name: "传说绿宝石", chance:0.003},
            {item_name: "紫晶碎片", chance:0.022},
            //5B
        ],
    });
    enemy_templates["威武星骑士"] = new Enemy({
        name: "Mighty Star Knight", 
        description: "Good thing the Barrier Lake's Blue Hat Wanderer didn't show up here wearing an even bigger hat. Otherwise it'd probably have a few trillion HP.", 
        xp_value: 4807526976, 
        rank: 3712,
        image: "image/enemy/E3712.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1352e8, attack: 63e8, agility: 52e8, attack_speed: 1.4, defense:27e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "紫晶碎片", chance:0.027},
            //9B
        ],
    });
    enemy_templates["圣荒城头目"] = new Enemy({
        name: "Shenghuang City Boss", 
        description: "The illusion even copies the weakness of the corresponding city's residents! The no-damage strategy is plain to see.", 
        xp_value: 4807526976, 
        rank: 3713,
        image: "image/enemy/E3713.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [18],
        spec_value: {18:1e15},
        tags: [],
        stats: {health: 1104.5e8, attack: 63e8, agility: 48e8, attack_speed: 1.4, defense:37e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "传承水晶·白", chance:0.04},
            {item_name: "传承水晶·橙", chance:0.04},
            {item_name: "传承水晶·粉", chance:0.04},
            //9B
        ],
    });
    enemy_templates["兰陵城头目"] = new Enemy({
        name: "Lanling City Boss", 
        description: "Same for this one! The Ice Palace illusion is deep in Yangang Territory, but the spirits within are fear made manifest.", 
        xp_value: 4807526976, 
        rank: 3714,
        image: "image/enemy/E3714.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [39],
        spec_value: {39:5000e8},
        tags: [],
        stats: {health: 924.5e8, attack: 55e8, agility: 50e8, attack_speed: 1.4, defense:44e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "幻境符文", chance:0.021},
            //9B
        ],
    });
    enemy_templates["战场不朽骸骨"] = new Enemy({
        name: "Battlefield Immortal Skeleton", 
        description: "Even the skull has turned black. Aura... it even got a bit stronger?", 
        xp_value: 4807526976, 
        rank: 3715,
        image: "image/enemy/E3715.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [11],
        tags: [],
        stats: {health: 900e8, attack: 65e8, agility: 52e8, attack_speed: 1.4, defense:30e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "幻境符文", chance:0.024},
            //9B
        ],
    });
    enemy_templates["血腥追风者"] = new Enemy({
        name: "Bloody Wind Chaser", 
        description: "The [Ruin Wind Chaser]'s conceptual disturbance carries over into the illusion! Chase Light is way too overpowered for a regular mob skill anyway...", 
        xp_value: 4807526976, 
        rank: 3716,
        image: "image/enemy/E3716.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [36,16],
        tags: [],
        stats: {health: 1350e8, attack: 65e8, agility: 52e8, attack_speed: 1.4, defense:30e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "幻境符文", chance:0.027},
            //9B
        ],
    });
    enemy_templates["黄桃重工B9"] = new Enemy({
        name: "Yellow Peach Heavy Industries B9", 
        description: "Heh, all grown up. The Drink Shield multiplier is ten times higher too. But — the Normal Attack Multiplier grew by a lot more than ten!", 
        xp_value: 4807526976, 
        rank: 3717,
        image: "image/enemy/E3717.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [12,47],
        tags: [],
        stats: {health: 100e8, attack: 68e8, agility: 60e8, attack_speed: 1.5, defense:54e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "引力反常", chance:0.022},
            //9B
        ],
    });
    enemy_templates["不可能三角B9"] = new Enemy({
        name: "Impossible Triangle B9", 
        description: "Is it possible... I'm just saying possible... that it has a bunch of pre-battle self-buff stats we just don't know about?", 
        xp_value: 4807526976, 
        rank: 3718,
        image: "image/enemy/E3718.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1512.5e8, attack: 77e8, agility: 64e8, attack_speed: 1.6, defense:48e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "引力反常", chance:0.024},
            //9B
        ],
    });
    enemy_templates["极寒之锋B9"] = new Enemy({
        name: "Frigid Edge B9", 
        description: "I'll probably never forget the terror of being dominated by Blood Edge B1. Also, an HP limit... Suppression got a 3.0 release?!", 
        xp_value: 4807526976, 
        rank: 3719,
        image: "image/enemy/E3719.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [49,54],
        spec_value:{49:{rnd:648,hp:10e8}},
        tags: [],
        stats: {health: 6480e8, attack: 88e8, agility: 68e8, attack_speed: 1.4, defense:1e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "传承水晶·蓝", chance:0.02},
            {item_name: "紫晶碎片", chance:0.03},
            //9B
        ],
    });
    enemy_templates["金色血眼B9"] = new Enemy({
        name: "Golden Blood Eye B9", 
        description: "Simple skills, extreme... go tell it to my Moonwheel!", 
        xp_value: 4807526976, 
        rank: 3720,
        image: "image/enemy/E3720.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [1],
        tags: [],
        stats: {health: 140, attack: 80e8, agility: 72e8, attack_speed: 1.5, defense:70e8}, //血量50%
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "引力反常", chance:0.026},
            //9B
        ],
    });
    enemy_templates["恐怖机人B9"] = new Enemy({
        name: "Terror Machine B9", 
        description: "I get the logic, but why aren't you 32x32? So the Void Gate was a Nether portal all along!", 
        xp_value: 4807526976, 
        rank: 3721,
        image: "image/enemy/E3721.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1200e8, attack: 81e8, agility: 76e8, attack_speed: 1.5, defense:60e8}, //血量50%*5(异界)
        loot_list: [
            {item_name: "传说红宝石", chance:0.003},
            {item_name: "传说绿宝石", chance:0.008},
            {item_name: "引力反常", chance:0.028},
            //9B
        ],
    });
    enemy_templates["冈崎喵妖"] = new Enemy({
        name: "Okazaki Cat Demon", 
        description: "Terrifying burst attack... where did your Swift go! You don't think you can land a hit while being this fragile, do you?", 
        xp_value: 7778742049, 
        rank: 3722,
        image: "image/enemy/E3722.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 90e8, attack: 240e8, agility: 88e8, attack_speed: 1.7, defense:80e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "天空级魂魄", chance:0.075},
            //16B
        ],
    });
    enemy_templates["血洛大陆骨干"] = new Enemy({
        name: "Xuelo Continent Backbone", 
        description: "The backbone went from bones to a slick mech! No wonder the Yangang City Lord Mansion never seemed that strong", 
        xp_value: 7778742049, 
        rank: 3723,
        image: "image/enemy/E3723.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 720e8, attack: 112e8, agility: 96e8, attack_speed: 1.5, defense:60e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "幻境符文", chance:0.041},
            //16B
        ],
    });
    enemy_templates["扭曲毒虫"] = new Enemy({
        name: "Twisted Poison Bug", 
        description: "Its means of buffing itself and weakening enemies are downright masterful. When will Neko get to learn these?", 
        xp_value: 7778742049, 
        rank: 3724,
        image: "image/enemy/E3724.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [8,19,46,47],
        spec_value:{8:10},
        tags: [],
        stats: {health: 1056e8, attack: 85e8, agility: 88e8, attack_speed: 1.4, defense:50e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "引力反常", chance:0.035},
            //16B
        ],
    });
    enemy_templates["狠咕兽"] = new Enemy({
        name: "Fierce Gu Beast", 
        description: "The version got updated... stacking impure raw numbers doesn't work anymore. Go tell it to my Normal Attack Multiplier!", 
        xp_value: 7778742049, 
        rank: 3725,
        image: "image/enemy/E3725.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 2777.5e8, attack: 110e8, agility: 100e8, attack_speed: 1.5, defense:55e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "紫晶碎片", chance:0.048},
            //16B
        ],
    });
    enemy_templates["超量凶悍树妖"] = new Enemy({
        name: "Overcharged Ferocious Tree Fiend", 
        description: "Generally, base stats twice the normal pinnacle earn the title [Overcharged/Breakthrough] and a rank like [Lackey/Human Tier]...<br>But for clarity, Neko RPG just uses plus signs for everything!", 
        xp_value: 7778742049, 
        rank: 3726,
        image: "image/enemy/E3726.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [31],
        tags: [],
        stats: {health: 1000e8, attack: 110e8, agility:104e8, attack_speed: 1.5, defense:50e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "传承水晶·粉", chance:0.12},
            //16B
        ],
    });
    enemy_templates["暗杀飞蛾"] = new Enemy({
        name: "Assassin Moth", 
        description: "Unfortunately, assassination doesn't work here — if you're in the combat box, you're a target!", 
        xp_value: 7778742049, 
        rank: 3727,
        image: "image/enemy/E3727.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [26],
        tags: [],
        stats: {health: 216e8, attack: 108.9e8, agility:100e8, attack_speed: 1.5, defense:88.36e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "幻境符文", chance:0.052},
            //16B
        ],
    });
    enemy_templates["古龙小兽"] = new Enemy({
        name: "Ancient Dragon Whelp", 
        description: "[Ancient Dragons] are the strongest dragon kind around here! Every one carries the bloodline of an adult <span class='realm_cloudy'>Nimbus Rank: Pinnacle</span>. This one probably won't grow up, though.", 
        xp_value: 7778742049, 
        rank: 3728,
        image: "image/enemy/E3728.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [26],
        tags: [],
        stats: {health: 2000e8, attack: 125e8, agility:108e8, attack_speed: 1.5, defense:72e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "紫晶碎片", chance:0.052},
            //16B
        ],
    });
    enemy_templates["巨人强豪"] = new Enemy({
        name: "Giant Powerhouse", 
        description: "Remember the [Giant Vanguard] from the infinite Secret Realm...? If the realm had no cap, at floor 891,880 it would have this one's attack power.", 
        xp_value: 7778742049, 
        rank: 3729,
        image: "image/enemy/E3729.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [16],
        tags: [],
        stats: {health: 750e8, attack: 132e8, agility:112e8, attack_speed: 1.5, defense:90e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "天空级魂魄", chance:0.081},
            //16B
        ],
    });
    enemy_templates["血洛流浪剑客"] = new Enemy({
        name: "Xuelo Wandering Swordsman", 
        description: "Another wanderer who drifted in! I'd love to learn Heaven Sword... there's no shortage of Normal Attack Multiplier, but attack multiplier zones are sorely lacking.", 
        xp_value: 7778742049, 
        rank: 3730,
        image: "image/enemy/E3730.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [10,20],
        tags: [],
        stats: {health: 1104.5e8, attack: 133e8, agility:116e8, attack_speed: 1.5, defense:78e8}, //血量50%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.015},
            {item_name: "魂晶锭", chance:0.022},
            //16B
        ],
    });
    enemy_templates["大门派精英"] = new Enemy({
        name: "Major Sect Elite", 
        description: "With an incredibly deep foundation, it could break through any time it wanted. But a future as a member of the [Heart Spirits] is just too dark...", 
        xp_value: 12586269025, 
        rank: 3731,
        image: "image/enemy/E3731.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +++</b></span>",
        size: "small",
        spec: [33,34],
        spec_value:{33:5},
        tags: [],
        stats: {health: 1521e8, attack: 114e8, agility:120e8, attack_speed: 1.2, defense:94e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "宇宙币", chance:0.028},
            //28B
        ],
    });
    //4-1
    enemy_templates["魔草绿球"] = new Enemy({
        name: "Magic Grass Green Ball", 
        description: "The weakest Nimbus 1 is still Nimbus 1! Sorry, the abilities from the earlier boss fight got revoked... want me to give Eve a few extra stats?", 
        xp_value: 12586269025, 
        rank: 4101,
        image: "image/enemy/E4101.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 1400e8, attack: 290e8, agility:140e8, attack_speed: 1.4, defense:130e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "C1·能量核心", chance:0.015},
            //50B
        ],
    });
    enemy_templates["刺穿的菇灵"] = new Enemy({
        name: "Impaled Mushroom Spirit", 
        description: "Suppression Potion's shining moment! Still asking to delete it? Can't delete it now!", 
        xp_value: 12586269025, 
        rank: 4102,
        image: "image/enemy/E4102.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 7290e8, attack: 300e8, agility:160e8, attack_speed: 1.6, defense:1}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "城门之星", chance:0.023},
            //50B
        ],
    });
    enemy_templates["奸猾绝凶兽"] = new Enemy({
        name: "Cunning Dire Beast", 
        description: "Summons a random enemy from this map on death. Forces you to swing one more time...", 
        xp_value: 12586269025, 
        rank: 4103,
        image: "image/enemy/E4103.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [60],
        tags: [],
        stats: {health: 5600e8, attack: 328e8, agility:180e8, attack_speed: 1.6, defense:125e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "破空紫蕨", chance:0.082},
            //50B
        ],
    });
    enemy_templates["暴风野蝠"] = new Enemy({
        name: "Storm Wild Bat", 
        description: "Teacher Bat-Wind~ I still remember you~ punch by punch~ knocking me into the mist~", 
        xp_value: 12586269025, 
        rank: 4104,
        image: "image/enemy/E4104.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [16],
        tags: [],
        stats: {health: 7840e8, attack: 255e8, agility:200e8, attack_speed: 1.5, defense:120e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "中等进化结晶碎片", chance:0.001},
            {item_name: "城门之星", chance:0.015},
            //50B
        ],
    });
    enemy_templates["城门战傀儡"] = new Enemy({
        name: "Gate Battle Golem", 
        description: "A golem that can match Nimbus Rank: Stage 1 must be worth quite a lot. These are part of the Gate Battle prizes too!", 
        xp_value: 12586269025, 
        rank: 4105,
        image: "image/enemy/E4105.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 16810e8, attack: 280e8, agility:220e8, attack_speed: 1.5, defense:140e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "魂晶锭", chance:0.09},
            {item_name: "盖亚合金锭", chance:0.001},
            //50B
        ],
    });
    enemy_templates["毒牙噬蝠"] = new Enemy({
        name: "Venom-Fang Devouring Bat", 
        description: "Why are all the mutant Wild Beasts bats? Is it the huge population base plus decent base stats?", 
        xp_value: 12586269025, 
        rank: 4106,
        image: "image/enemy/E4106.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [7,8],
        spec_value:{8:10},
        tags: [],
        stats: {health: 11560e8, attack: 370e8, agility:240e8, attack_speed: 1.5, defense:120e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "C1·能量核心", chance:0.02},
            //50B
        ],
    });
    enemy_templates["深邃法师小队"] = new Enemy({
        name: "Abyssal Mage Squad", 
        description: "10 Sky 8s taking down a Nimbus 1. This is our noble magic school! By the way, the attack speed isn't a typo.", 
        xp_value: 11349031700, 
        rank: 4107,
        image: "image/enemy/E4107.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 [x10]</b></span>",
        size: "small",
        spec: [61,0],
        tags: [],
        stats: {health: 5600e8, attack: 140e8, agility:200e8, attack_speed: 4.5, defense:160e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "城门之星", chance:0.03},
            //50B
        ],
    });
    enemy_templates["燕岗狂剑小队"] = new Enemy({
        name: "Yangang Frenzied Sword Squad", 
        description: "A squad that cuts deeper wounds through consecutive slashes. Multiple effective hits compressed into one gives it Nimbus-tier armor-breaking power. And yes, this attack speed isn't a typo either.", 
        xp_value: 22698063400, 
        rank: 4108,
        image: "image/enemy/E4108.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 ++ [x10]</b></span>",
        size: "small",
        spec: [61],
        tags: [],
        stats: {health: 6760e8, attack: 299e8, agility:220e8, attack_speed: 7.5, defense:0e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "城门之星", chance:0.05},
            //50B
        ],
    });
    enemy_templates["古树蜘蛛"] = new Enemy({
        name: "Ancient Tree Spider", 
        description: "Friendly reminder: switching to Giant Star does nothing to break its defense.", 
        xp_value: 20365011074, 
        rank: 4109,
        image: "image/enemy/E4109.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [9],
        tags: [],
        stats: {health: 5290e8, attack: 625e8, agility:280e8, attack_speed: 1.2, defense:289e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.05},
            {item_name: "力场发生器", chance:0.022},
            //90B
        ],
    });
    enemy_templates["燕城看门人"] = new Enemy({
        name: "Yan City Gatekeeper", 
        description: "Actually stationed at Yangang City's various outposts, its psychic force covers several gates for detailed inspection. But if it came to a fight, could this one really stop anyone...", 
        xp_value: 12586269025, 
        rank: 4110,
        image: "image/enemy/E4110.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 8600e8, attack: 410e8, agility:300e8, attack_speed: 1.6, defense:170e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.03},
            {item_name: "破空紫蕨", chance:0.04},
            {item_name: "魂晶锭", chance:0.04},
            //50B
        ],
    });
    enemy_templates["炽烈茸茸"] = new Enemy({
        name: "Incandescent Fluffy", 
        description: "It's glowing green! By Wien's displacement law, its color temperature is about 5400K. As for why the sun isn't green... probably a cone-cell sensitivity thing.", 
        xp_value: 20365011074, 
        rank: 4111,
        image: "image/enemy/E4111.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 932e8, attack: 466e8, agility:300e8, attack_speed: 1.6, defense:233e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.05},
            {item_name: "C1·能量核心", chance:0.035},
            //90B
        ],
    });
    enemy_templates["城门战淘汰者"] = new Enemy({
        name: "Gate Battle Eliminated", 
        description: "Fellow Daoist, please step into my Human Emperor Banner for a chat~ When can Neko consider forging a Human Emperor Banner?", 
        xp_value: 20365011074, 
        rank: 4112,
        image: "image/enemy/E4112.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 10890e8, attack: 484e8, agility:320e8, attack_speed: 1.6, defense:190e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.05},
            {item_name: "力场发生器", chance:0.02},
            //90B
        ],
    });
    enemy_templates["哥布林头目"] = new Enemy({
        name: "Goblin Boss", 
        description: "Goblins, a powerful race of Xuelo... we urgently need paladins to purify them.", 
        xp_value: 20365011074, 
        rank: 4113,
        image: "image/enemy/E4113.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 7400e8, attack: 710e8, agility:340e8, attack_speed: 1.7, defense:280e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.05},
            {item_name: "城门之星", chance:0.03},
            {item_name: "中等进化结晶碎片", chance:0.0015},
            //90B
        ],
    });
    enemy_templates["燕岗知识分子"] = new Enemy({
        name: "Yangang Intellectual", 
        description: "Knowledge is power! I get it now! — shouting that, he charged right in.", 
        xp_value: 20365011074, 
        rank: 4114,
        image: "image/enemy/E4114.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [54],
        tags: [],
        stats: {health: 61000e8, attack: 540e8, agility:360e8, attack_speed: 1.7, defense:90e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.05},
            {item_name: "魂晶锭", chance:0.15},
            //90B
        ],
    });
    enemy_templates["古古怪树"] = new Enemy({
        name: "Ancient Odd Tree", 
        description: "Temporary HP drain was hard to implement, so it became 5x damage taken instead. Teacher's HP bar looks a bit purple — heart trouble?", 
        xp_value: 20365011074, 
        rank: 4115,
        image: "image/enemy/E4115.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [62],
        tags: [],
        stats: {health: 12960e8, attack: 441e8, agility:360e8, attack_speed: 1.7, defense:256e8}, //血量100%
        loot_list: [
            {item_name: "传说绿宝石", chance:0.05},
            {item_name: "城门之星", chance:0.02},
            {item_name: "力场发生器", chance:0.01},
            //90B
        ],
    });
    enemy_templates["燕岗射手小队"] = new Enemy({
        name: "Yangang Archer Squad", 
        description: "To this day we still don't know why a sniping skill can be amplified by squad size.", 
        xp_value: 77787420490, 
        rank: 4201,
        image: "image/enemy/E4201.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++[x10]</b></span>",
        size: "small",
        spec: [61,29],
        spec_value:{29:500e8},
        tags: [],
        stats: {health: 12960e8, attack: 890e8, agility:540e8, attack_speed: 1.6, defense:490e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.015},
            {item_name: "城门之星", chance:0.05},
            //160B
        ],
    });
    enemy_templates["壮硕走地兽"] = new Enemy({
        name: "Burly Ground Beast", 
        description: "A well-balanced fighter covered head to toe in scales. If even Oppression can't give you an edge, you were never going to win!", 
        xp_value: 20365011074 , 
        rank: 4202,
        image: "image/enemy/E4202.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [51],
        tags: [],
        stats: {health: 7840e8, attack: 810e8, agility:420e8, attack_speed: 1.6, defense:340e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.005},
            {item_name: "云霄宝肉", chance:0.008},
            //90B
        ],
    });
    enemy_templates["水晶骷髅"] = new Enemy({
        name: "Crystal Skeleton", 
        description: "If a skeleton is made entirely of crystal instead of bone, can it still be called a skeleton?", 
        xp_value: 20365011074, 
        rank: 4203,
        image: "image/enemy/E4203.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [51,1],
        tags: [],
        stats: {health: 1000, attack: 660e8, agility:440e8, attack_speed: 1.8, defense:1}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.005},
            {item_name: "远古碎片", chance:0.014},
            //90B
        ],
    });
    enemy_templates["绿原圣触"] = new Enemy({
        name: "Green Plain Holy Tentacle", 
        description: "Magic Tower stereotype #1: anything that looks like a snake or tentacle exists to inflict debuffs. That's false.", 
        xp_value: 20365011074, 
        rank: 4204,
        image: "image/enemy/E4204.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [27,31],
        tags: [],
        stats: {health: 6760e8, attack: 680e8, agility:480e8, attack_speed: 1.6, defense:360e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.005},
            {item_name: "草木之芯", chance:0.01},
            //90B
        ],
    });
    enemy_templates["腐毒仙子"] = new Enemy({
        name: "Rot-Venom Fairy", 
        description: "Magic Tower stereotype #2: anything with wings can heal itself. That one's actually true.", 
        xp_value: 32951280099, 
        rank: 4205,
        image: "image/enemy/E4205.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2</b></span>",
        size: "small",
        spec: [8,31],
        spec_value:{8:10},
        tags: [],
        stats: {health: 9610e8, attack: 740e8, agility:460e8, attack_speed: 1.6, defense:370e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.01},
            {item_name: "血灵液", chance:0.015},
            {item_name: "C1·能量核心", chance:0.017},
            //160B
        ],
    });
    enemy_templates["奥术大师"] = new Enemy({
        name: "Arcane Master", 
        description: "Lawful evil: remember the hexagonal red gem on 376F? That's what you get for eating the hexagonal yellow gem without checking the map...", 
        xp_value: 32951280099, 
        rank: 4206,
        image: "image/enemy/E4206.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2</b></span>",
        size: "small",
        spec: [0,12,60],
        tags: [],
        stats: {health: 500e8, attack: 900e8, agility:600e8, attack_speed: 1.6, defense:540e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.01},
            {item_name: "C1·能量核心", chance:0.03},
            {item_name: "远古碎片", chance:0.015},
            {item_name: "中等进化结晶碎片", chance:0.002},
            //160B
        ],
    });
    
    enemy_templates["绿原蜂后"] = new Enemy({
        name: "Green Plain Queen Bee", 
        description: "Wasn't the last thing called 'Green Plain' that old guy in 1-3? Was he secretly a hidden master...", 
        xp_value: 53316291173 , 
        rank: 4207,
        image: "image/enemy/E4207.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [8,31],
        spec_value:{8:10},
        tags: [],
        stats: {health: 20800e8, attack: 1040e8, agility:600e8, attack_speed: 1.6, defense:520e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.015},
            {item_name: "血灵液", chance:0.035},
            //280B
        ],
    });
    enemy_templates["燕岗威武小队"] = new Enemy({
        name: "Yangang Mighty Squad", 
        description: "A squad better at drawing fire than at swift attacks. Of course, here they're just roadside fodder.", 
        xp_value: 29712150730, 
        rank: 4208,
        image: "image/enemy/E4208.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10]</b></span>",
        size: "small",
        spec: [5,61],
        tags: [],
        stats: {health: 13000e8, attack: 570e8, agility: 350e8, attack_speed: 1.5, defense:290e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.005},
            {item_name: "城门之星", chance:0.01},
            {item_name: "远古碎片", chance:0.01},
            //90B
        ],
    });
    enemy_templates["绿原守灵人"] = new Enemy({
        name: "Green Plain Vigil Keeper", 
        description: "By rights a 50% Aura should be an HP aura or something. But I forgot to make that! Slacked off!", 
        xp_value: 53316291173 , 
        rank: 4209,
        image: "image/enemy/E4209.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 10800e8, attack: 960e8, agility:760e8, attack_speed: 1.6, defense:640e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.015},
            {item_name: "草木之芯", chance:0.03},
            //280B
        ],
    });
    enemy_templates["燕岗钢铁战士"] = new Enemy({
        name: "Yangang Steel Warrior", 
        description: "Missing Eve now? Of course, crafting a full set of gear is definitely more worthwhile.", 
        xp_value: 32951280099, 
        rank: 4210,
        image: "image/enemy/E4210.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2</b></span>",
        size: "small",
        spec: [63],
        tags: [],
        stats: {health: 10240e8, attack: 800e8, agility:600e8, attack_speed: 1.6, defense:400e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.01},
            {item_name: "远古碎片", chance:0.015},
            {item_name: "C1·能量核心", chance:0.025},
            //160B
        ],
    });
    enemy_templates["燕岗骑砍小队"] = new Enemy({
        name: "Yangang Cavalry Squad", 
        description: "A squad that forces enemies to yield through overwhelming attack speed. You really think you can come out ahead in a melee?", 
        xp_value: 29712150730, 
        rank: 4211,
        image: "image/enemy/E4211.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10]</b></span>",
        size: "small",
        spec: [5,61],
        tags: [],
        stats: {health: 7200e8, attack: 700e8, agility: 350e8, attack_speed: 3.6, defense:200e8}, //血量100x
        loot_list: [
            {item_name: "神话黄宝石", chance:0.005},
            {item_name: "云霄宝肉", chance:0.008},
            //90B
        ],
    });
    enemy_templates["燕岗金甲战士"] = new Enemy({
        name: "Yangang Gold-Armored Warrior", 
        description: "Burst attack, easy as pie... oh no! No no no!!", 
        xp_value: 32951280099, 
        rank: 4212,
        image: "image/enemy/E4212.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2</b></span>",
        size: "small",
        spec: [16,63],
        tags: [],
        stats: {health: 8410e8, attack: 740e8, agility:620e8, attack_speed: 1.6, defense:470e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.01},
            {item_name: "远古碎片", chance:0.015},
            {item_name: "血灵液", chance:0.01},
            //160B
        ],
    });
    enemy_templates["燕岗卫戍小队"] = new Enemy({
        name: "Yangang Garrison Squad", 
        description: "A squad focused on defensive formations... bro thinks 36 billion defense is real strong in 4-2.", 
        xp_value: 29712150730, 
        rank: 4213,
        image: "image/enemy/E4213.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10]</b></span>",
        size: "small",
        spec: [61],
        tags: [],
        stats: {health: 1690e8, attack: 720e8, agility: 350e8, attack_speed: 1.8, defense:360e8}, //血量100x
        loot_list: [
            {item_name: "神话黄宝石", chance:0.005},
            {item_name: "血灵液", chance:0.012},
            //90B
        ],
    });
    enemy_templates["燕岗暮年强者"] = new Enemy({
        name: "Yangang Twilight Powerhouse", 
        description: "Not much time left anyway, so why not fight one last time for the clan? But your defense is way too low.", 
        xp_value: 32951280099, 
        rank: 4214,
        image: "image/enemy/E4214.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2</b></span>",
        size: "small",
        spec: [20],
        tags: [],
        stats: {health: 19200e8, attack: 650e8, agility:650e8, attack_speed: 1.6, defense:200e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.01},
            {item_name: "草木之芯", chance:0.01},
            {item_name: "远古碎片", chance:0.01},
            //160B
        ],
    });
    enemy_templates["燕岗精英铁卫"] = new Enemy({
        name: "Yangang Elite Iron Guard", 
        description: "Are you sure you're elite? Don't tell me guards test their strength by standing there getting hit.", 
        xp_value: 32951280099, 
        rank: 4215,
        image: "image/enemy/E4215.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 24900e8, attack: 690e8, agility:550e8, attack_speed: 1.6, defense:380e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.01},
            {item_name: "远古碎片", chance:0.025},
            //160B
        ],
    });
    enemy_templates["燕岗名流商人"] = new Enemy({
        name: "Yangang Celebrity Merchant", 
        description: "[Call for Help] was just too hard to implement. The RPG's [Defeat Shift] actually fits this trait better... so let's just use that! By the way, the loot comes from the goons it summons.", 
        xp_value: 53316291173 , 
        rank: 4216,
        image: "image/enemy/E4216.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [60],
        tags: [],
        stats: {health: 12600e8, attack: 1080e8, agility:650e8, attack_speed: 1.6, defense:480e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.015},
            {item_name: "云霄宝肉", chance:0.012},
            {item_name: "草木之芯", chance:0.015},
            {item_name: "中等进化结晶碎片", chance:0.0025},
            //280B
        ],
    });
    enemy_templates["燕岗江洋大盗"] = new Enemy({
        name: "Yangang Notorious Bandit", 
        description: "The Qingye River Thief didn't change his name because he couldn't make ends meet, but because he got strong enough to rob the whole of Yangang Territory.", 
        xp_value: 53316291173 , 
        rank: 4217,
        image: "image/enemy/E4217.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [46,47],
        tags: [],
        stats: {health: 10500e8, attack: 1100e8, agility:720e8, attack_speed: 1.6, defense:605e8}, //血量100%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.015},
            {item_name: "C1·能量核心", chance:0.02},
            {item_name: "远古碎片", chance:0.03},
            {item_name: "血灵液", chance:0.01},
            //280B
        ],
    });
    enemy_templates["燕岗战法小队"] = new Enemy({
        name: "Yangang Battle-Mage Squad", 
        description: "Who signed him up? Looks like he slipped in from the Gate Battle while the sentry post was taken out.", 
        xp_value: 29712150730 , 
        rank: 4301,
        image: "image/enemy/E4301.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10]</b></span>",
        size: "small",
        spec: [61,0,3],
        tags: [],
        stats: {health: 12000e8, attack: 200e8, agility:200e8, attack_speed: 1.8, defense:200e8}, //血量200%
        loot_list: [
            {item_name: "神话黄宝石", chance:0.015},
            {item_name: "血灵液", chance:0.015},
            //90B
            //
        ],
    });
    enemy_templates["毛茸茸绅士"] = new Enemy({
        name: "Fluffy Gentleman", 
        description: "Unlike those guys who could be bribed with money, the more money it sees on you, the more it wants to kill you and take it...", 
        xp_value: 53316291173 , 
        rank: 4302,
        image: "image/enemy/E4302.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [18,39],
        spec_value:{18:-500e15,39:1000e16},
        stats: {health: 25000e8, attack: 1090e8, agility:760e8, attack_speed: 1.6, defense:650e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "爆燃粉末", chance:0.021},
            //280B
        ],
    });
    enemy_templates["驯兽地龙"] = new Enemy({
        name: "Tamed Earth Dragon", 
        description: "An earth dragon bred as a tamed beast, now no weaker than an ordinary flying dragon. Comprehension just can't be force-fed, so it's stuck at this level.", 
        xp_value: 53316291173 , 
        rank: 4303,
        image: "image/enemy/E4303.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [16],
        stats: {health: 45000e8, attack: 1600e8, agility:800e8, attack_speed: 1.6, defense:720e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "远古碎片", chance:0.02},
            {item_name: "血灵液", chance:0.02},
            //280B
        ],
    });
    enemy_templates["驯兽养殖者"] = new Enemy({
        name: "Beast Breeder", 
        description: "Looks ferocious and terrifying, but those are just tamed insects. Apart from being on the opposite side, it's not really a bad person.", 
        xp_value: 53316291173 , 
        rank: 4304,
        image: "image/enemy/E4304.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [60],
        stats: {health: 17000e8, attack: 2250e8, agility:850e8, attack_speed: 1.6, defense:750e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "中等进化结晶碎片", chance:0.003},
            {item_name: "云霄级魂魄", chance:0.014},
            //280B
        ],
    });
    enemy_templates["燕岗巨斧斗士"] = new Enemy({
        name: "Yangang Great-Axe Fighter", 
        description: "Shouldn't a great-axe warrior be at least Stage 9 of the same realm? Well, looks like he just has a big axe.", 
        xp_value: 53316291173 , 
        rank: 4305,
        image: "image/enemy/E4305.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [22,32],
        stats: {health: 23120e8, attack: 880e8, agility:900e8, attack_speed: 1.6, defense:576e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "琥珀金骨", chance:0.011},
            //280B
        ],
    });
    enemy_templates["燕岗双剑小队"] = new Enemy({
        name: "Yangang Twin-Sword Squad", 
        description: "The previous squads all had super high combo counts. 'Twin-Sword' probably means ten people sharing 2 swords~", 
        xp_value: 125862690250 , 
        rank: 4306,
        image: "image/enemy/E4306.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 [x10]</b></span>",
        size: "small",
        tags: [],
        spec: [3],
        stats: {health: 55000e8, attack: 1950e8, agility:1400e8, attack_speed: 1.6, defense:1100e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "云霄级魂魄", chance:0.023},
            //500B
        ],
    });
    enemy_templates["燕岗大剑战士"] = new Enemy({
        name: "Yangang Greatsword Warrior", 
        description: "Scattered Petals is overdue for a buff. Look how much HP Neko has stacked!", 
        xp_value: 53316291173, 
        rank: 4307,
        image: "image/enemy/E4307.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [37,7],
        stats: {health: 21000e8, attack: 1400e8, agility:960e8, attack_speed: 1.6, defense:600e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "琥珀金骨", chance:0.016},
            //280B
        ],
    });
    enemy_templates["燕岗城警戒哨"] = new Enemy({
        name: "Yangang City Sentry Post", 
        description: "Time Lock got turned into roadside fodder by all those multipliers! Balance, please —", 
        xp_value: 53316291173, 
        rank: 4308,
        image: "image/enemy/E4308.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [12],
        stats: {health: 17600e8, attack: 1400e8, agility:960e8, attack_speed: 1.6, defense:600e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "爆燃粉末", chance:0.01},
            {item_name: "远古碎片", chance:0.018},
            //280B
        ],
    });
    enemy_templates["独行双剑侠"] = new Enemy({
        name: "Lone Twin-Sword Hero", 
        description: "You must be the one who stole the Twin-Sword Squad's attack speed. One more hit than Burning Clouds!", 
        xp_value: 53316291173, 
        rank: 4309,
        image: "image/enemy/E4309.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [33],
        spec_value:{33:7},
        stats: {health: 6400e8, attack: 1600e8, agility:1000e8, attack_speed: 1.1, defense:800e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "血灵液", chance:0.02},
            {item_name: "灵红补给品", chance:0.006},
            //280B
        ],
    });
    enemy_templates["诡计披甲人"] = new Enemy({
        name: "Scheming Armored Man", 
        description: "Everyone here? Good, then I'm out (^^)", 
        xp_value: 53316291173, 
        rank: 4310,
        image: "image/enemy/E4310.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [60],
        stats: {health: 33620e8, attack: 1764e8, agility:1060e8, attack_speed: 1.0, defense:900e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "琥珀金骨", chance:0.016},
            //280B
        ],
    });
    enemy_templates["自守的斗士"] = new Enemy({
        name: "Self-Guarding Fighter", 
        description: "Same 90 billion defense, yet one guy with 176.4 billion attack can only think of running, while another with 145 billion charges straight ahead...", 
        xp_value: 53316291173, 
        rank: 4311,
        image: "image/enemy/E4311.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        tags: [],
        spec: [60],
        stats: {health: 54000e8, attack: 1450e8, agility:1120e8, attack_speed: 1.8, defense:900e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.005},
            {item_name: "爆燃粉末", chance:0.010},
            {item_name: "琥珀金骨", chance:0.012},
            //280B
        ],
    });
    enemy_templates["燕岗杖剑大队"] = new Enemy({
        name: "Yangang Staff-and-Sword Battalion", 
        description: "Actually, the number of enemies in the picture hints at the number of digits in the real count (runs away). The XP looks like a lot, but the Nimbus Rank bottleneck will eat it for you, then level suppression eats another 80%~", 
        xp_value: 297121507300, 
        rank: 4312,
        image: "image/enemy/E4312.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x100]</b></span>",
        size: "small",
        tags: [],
        spec: [64,37],
        stats: {health: 95000e8, attack: 1650e8, agility:1200e8, attack_speed: 1.6, defense:1050e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "血灵液", chance:0.078},
            //500B
        ],
    });
    enemy_templates["茸茸魔导师"] = new Enemy({
        name: "Fluffy Archmage", 
        description: "Now you see why the Mythic Gem HP multiplier got raised! As for the first few dozen all adding HP... don't sweat the details.", 
        xp_value: 86267571272, 
        rank: 4313,
        image: "image/enemy/E4313.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [54,0],
        stats: {health: 192200e8, attack: 1690e8, agility:1280e8, attack_speed: 1.6, defense:1260e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "灵红补给品", chance:0.014},
            //500B
        ],
    });
    enemy_templates["燕岗城巡逻哨"] = new Enemy({
        name: "Yangang City Patrol Post", 
        description: "[Patrol] sounds lower-ranked than [Sentry], but think 'exam invigilator' versus 'exam inspector' and it makes sense.", 
        xp_value: 86267571272, 
        rank: 4314,
        image: "image/enemy/E4314.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [10,5],
        stats: {health: 72000e8, attack: 1849e8, agility:1360e8, attack_speed: 1.6, defense:1200e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "云霄级魂魄", chance:0.023},
            //500B
        ],
    });
    enemy_templates["燕岗壁垒大队"] = new Enemy({
        name: "Yangang Bulwark Battalion", 
        description: "(Sayuki flipping through floor 399) (deeply disappointed). Such a gifted guy not being a boss fight is a real shame...", 
        xp_value: 297121507300, 
        rank: 4315,
        image: "image/enemy/E4315.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x100]</b></span>",
        size: "small",
        tags: [],
        spec: [64],
        stats: {health: 14400e8, attack: 2500e8, agility:1440e8, attack_speed: 1.6, defense:1500e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "远古碎片", chance:0.10},
            //500B
        ],
    });
    enemy_templates["奸诈的恶棍"] = new Enemy({
        name: "Treacherous Villain", 
        description: "Oops... I'd already planned to swap Call for Help with Defeat Shift. Nobody told me the two could coexist! Fine, have a Double Strike as compensation.", 
        xp_value: 86267571272, 
        rank: 4316,
        image: "image/enemy/E4316.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [60,3],
        stats: {health: 145800e8, attack: 2401e8, agility:1520e8, attack_speed: 1.6, defense:1200e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "灵红补给品", chance:0.016},
            //500B
        ],
    });
    enemy_templates["燕岗魔力大队"] = new Enemy({
        name: "Yangang Mana Battalion", 
        description: "Such high attack AND Magic Attack at the same time... is this the power of a battalion?", 
        xp_value: 480752697600, 
        rank: 4317,
        image: "image/enemy/E4317.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle + [x100]</b></span>",
        size: "small",
        tags: [],
        spec: [64,0],
        stats: {health: 42000e8, attack: 2200e8, agility:1600e8, attack_speed: 1.6, defense:1400e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "中等进化结晶碎片", chance:0.005},
            {item_name: "爆燃粉末", chance:0.035},
            //500B
        ],
    });
    enemy_templates["隐秘行刺者"] = new Enemy({
        name: "Hidden Assassin", 
        description: "What, you want to fight me for resources? Stab you dead, meow (DMG 50x) stab you dead, meow (DMG 50x) stab you dead, meow (DMG 50x).", 
        xp_value: 86267571272, 
        rank: 4318,
        image: "image/enemy/E4318.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [40],
        stats: {health: 51680e8, attack: 2584e8, agility:1680e8, attack_speed: 1.6, defense:1597e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "琥珀金骨", chance:0.022},
            //500B
        ],
    });
    enemy_templates["公正的袍师"] = new Enemy({
        name: "Righteous Robed Master", 
        description: "160x HP/DEF — stronger than the 60x Blue Hat mob from back in the day! Though partly that's because mob HP multipliers keep going up...", 
        xp_value: 86267571272, 
        rank: 4319,
        image: "image/enemy/E4319.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [42],
        stats: {health: 200000e8, attack: 2500e8, agility:1680e8, attack_speed: 1.6, defense:1250e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "中等进化结晶碎片", chance:0.005},
            {item_name: "云霄级魂魄", chance:0.03},
            //500B
        ],
    });
    enemy_templates["燕岗全职大队"] = new Enemy({
        name: "Yangang Full-Time Battalion", 
        description: "Report — 40 of the 100 in our unit are casting Hardening magic! Our attack is way lower than the next unit that doesn't harden!!", 
        xp_value: 480752697600, 
        rank: 4320,
        image: "image/enemy/E4320.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle + [x100]</b></span>",
        size: "small",
        tags: [],
        spec: [64,0,63],
        stats: {health: 42000e8, attack: 1200e8, agility:1560e8, attack_speed: 1.6, defense:1400e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "琥珀金骨", chance:0.024},
            //500B
        ],
    });
    enemy_templates["青年天才"] = new Enemy({
        name: "Young Prodigy", 
        description: "Lingruo? Did Baifang really reincarnate?! Nimbus Rank lives 10 eras, so technically anyone under 3 eras is young... but not reaching Stage 5 within 1 era basically means never seeing Domain Rank in this lifetime.", 
        xp_value: 86267571272, 
        rank: 4321,
        image: "image/enemy/E4321.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [34],
        stats: {health: 160000e8, attack: 2400e8, agility:2000e8, attack_speed: 1.6, defense:1750e8}, //血量200%
        loot_list: [
            {item_name: "神话蓝宝石", chance:0.012},
            {item_name: "云霄级魂魄", chance:0.035},
            //500B
        ],
    });
    enemy_templates["青衣卫巫小队"] = new Enemy({
        name: "Blue-Robed Guardian Witch Squad", 
        description: "How many zones in are we? Finally someone realized mages can heal warriors... that's 1.5 stages of combat power! Seriously!", 
        xp_value: 329512800990, 
        rank: 4401,
        image: "image/enemy/E4401.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 [x10]</b></span>",
        size: "small",
        tags: [],
        spec: [34],
        stats: {health: 660000e8, attack: 5200e8, agility:3000e8, attack_speed: 1.8, defense:1900e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "C1·能量核心", chance:0.10},
            {item_name: "魔力布匹", chance:0.011},
            //900B
        ],
    });
    enemy_templates["青茸茸将军"] = new Enemy({
        name: "Cyan Fluffy General", 
        description: "How did something that only calls for help make General... or is it actually a scout-type character?", 
        xp_value: 86267571272, 
        rank: 4402,
        image: "image/enemy/E4402.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [60],
        stats: {health: 660000e8, attack: 3450e8, agility:2150e8, attack_speed: 1.8, defense:1700e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.003},
            {item_name: "魔力布匹", chance:0.009},
            //500B
        ],
    });
    enemy_templates["青鬼八爪鱼"] = new Enemy({
        name: "Blue Ghost Octopus", 
        description: "A sneak attack... that's for turning my kin into Barrier Lake flesh! Learned your lesson now?", 
        xp_value: 86267571272, 
        rank: 4403,
        image: "image/enemy/E4403.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [48],
        spec_value: {48:36e8},
        stats: {health: 240000e8, attack: 4300e8, agility:2300e8, attack_speed: 1.8, defense:1200e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.003},
            {item_name: "极冰骨髓", chance:0.007},
            //500B
        ],
    });
    enemy_templates["红仆小恶魔"] = new Enemy({
        name: "Red Servant Imp", 
        description: "It's just Suppress, right? Watch me handle it with ease... wait! What is THIS?!", 
        xp_value: 86267571272, 
        rank: 4404,
        image: "image/enemy/E4404.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [5,62],
        stats: {health: 700000e8, attack: 2900e8, agility:2450e8, attack_speed: 1.8, defense:1600e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.003},
            {item_name: "残破兽铠", chance:0.011},
            //500B
        ],
    });
    enemy_templates["红角茸茸"] = new Enemy({
        name: "Red-Horned Fluffy", 
        description: "Look at what kind of soldiers the Cyan Fluffy General recruited. What a pair... whatever, just eat it.", 
        xp_value: 86267571272, 
        rank: 4405,
        image: "image/enemy/E4405.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3</b></span>",
        size: "small",
        tags: [],
        spec: [],
        stats: {health: 600000e8, attack: 3200e8, agility:2600e8, attack_speed: 1.8, defense:1900e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.003},
            {item_name: "爆燃粉末", chance:0.02},
            {item_name: "残破兽铠", chance:0.005},
            //500B
        ],
    });
    enemy_templates["天青驯兽"] = new Enemy({
        name: "Azure Tamed Beast", 
        description: "[Beast Breeder], just how far did your eyes see? Or did this thing simply betray you?", 
        xp_value: 139583862445, 
        rank: 4406,
        image: "image/enemy/E4406.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [],
        stats: {health: 369800e8, attack: 3969e8, agility:2750e8, attack_speed: 1.8, defense:2400e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "极冰骨髓", chance:0.007},
            {item_name: "魔力布匹", chance:0.007},
            //900B
        ],
    });
    enemy_templates["飞飞茸茸"] = new Enemy({
        name: "Flyfly Fluffy", 
        description: "Up it goes~ interrupting your pleasant attacking experience!", 
        xp_value: 139583862445, 
        rank: 4407,
        image: "image/enemy/E4407.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [66],
        stats: {health: 1000000e8, attack: 4300e8, agility:2900e8, attack_speed: 1.8, defense:2100e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "C1·能量核心", chance:0.15},
            {item_name: "爆燃粉末", chance:0.04},
            //900B
        ],
    });
    enemy_templates["青面大侠"] = new Enemy({
        name: "Blue-Faced Hero", 
        description: "Not breaking through is such a waste of talent. A powerhouse like this should have at least one plus even after breaking through.", 
        xp_value: 225851433717, 
        rank: 4408,
        image: "image/enemy/E4408.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 ++</b></span>",
        size: "small",
        tags: [],
        spec: [0],
        stats: {health: 250000e8, attack: 3025e8, agility:3450e8, attack_speed: 1.8, defense:3025e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.03},
            {item_name: "魔力布匹", chance:0.01},
            {item_name: "燃血鲜花", chance:0.007},
            //1.6U
        ],
    });
    enemy_templates["红邪鬼随从商"] = new Enemy({
        name: "Red Fiend Attendant Merchant", 
        description: "By rights there should be a mini-BOSS called Red Fiend. Unlocks after clearing 4-4-2...", 
        xp_value: 139583862445, 
        rank: 4409,
        image: "image/enemy/E4409.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [5,60],
        stats: {health: 1400000e8, attack: 4000e8, agility:3050e8, attack_speed: 1.8, defense:1800e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "残破兽铠", chance:0.015},
            {item_name: "燃血鲜花", chance:0.002},
            //900B
        ],
    });
    enemy_templates["绯红剑侍"] = new Enemy({
        name: "Crimson Sword Attendant", 
        description: "More and more HP sponges! But this special trait... if all else fails, how about learning [Rend] for a flat 1.5x Normal Attack Multiplier?", 
        xp_value: 139583862445, 
        rank: 4410,
        image: "image/enemy/E4410.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [67],
        stats: {health: 3999600e8, attack: 5300e8, agility:3200e8, attack_speed: 1.8, defense:2100e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "燃血鲜花", chance:0.006},
            //900B
        ],
    });
    enemy_templates["青衣魔法使"] = new Enemy({
        name: "Blue-Robed Magic User", 
        description: "The princess that Magic Tower players worked so hard to rescue ends up on the battlefield like this. A truly tragic ending.", 
        xp_value: 139583862445, 
        rank: 4411,
        image: "image/enemy/E4411.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [49,62],
        spec_value:{49:{rnd:1000,hp:540e8}},
        stats: {health: 1260000e8, attack: 6100e8, agility:3350e8, attack_speed: 1.8, defense:2700e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "魔力布匹", chance:0.015},
            //900B
        ],
    });
    enemy_templates["难缠的红蝙蝠"] = new Enemy({
        name: "Troublesome Red Bat", 
        description: "If you really think this thing is absurd, go back and read some Suppression books... they'll definitely help.", 
        xp_value: 139583862445, 
        rank: 4412,
        image: "image/enemy/E4412.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [52,54],
        stats: {health: 2440000e8, attack: 9000e8, agility:3500e8, attack_speed: 1.8, defense:1e4}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "残破兽铠", chance:0.020},
            //900B
        ],
    });
    enemy_templates["深红毒蛇刺剑"] = new Enemy({
        name: "Crimson Viper Rapier", 
        description: "A merciless defense-check bot. In a normal zone this guy would be beefy enough for the -4 sub-zone, but this is 4-4 where mechanic monsters run wild, so off to 4-4-3 it goes~", 
        xp_value: 139583862445, 
        rank: 4413,
        image: "image/enemy/E4413.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [20],
        stats: {health: 1680000e8, attack: 3600e8, agility:3650e8, attack_speed: 1.8, defense:3250e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "残破兽铠", chance:0.015},
            {item_name: "爆燃粉末", chance:0.012},
            //900B
        ],
    });
    enemy_templates["蛮血枭蝎"] = new Enemy({
        name: "Savage-Blood Owl Scorpion", 
        description: "Scattered Petals giveth, Scattered Petals taketh away. The original version is unplayable in Act IV...", 
        xp_value: 225851433717, 
        rank: 4414,
        image: "image/enemy/E4414.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 ++</b></span>",
        size: "small",
        tags: [],
        spec: [68,54],//散华·改
        stats: {health: 2500000e8, attack: 5400e8, agility:3800e8, attack_speed: 1.8, defense:3300e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.03},
            {item_name: "燃血鲜花", chance:0.012},
            //1.6U
        ],
    });
    enemy_templates["冰霜骸骨"] = new Enemy({
        name: "Frost Skeleton", 
        description: "Here's 810 billion combined ATK/DEF. Hope you survive the winter.", 
        xp_value: 139583862445, 
        rank: 4415,
        image: "image/enemy/E4415.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [50],
        spec_value:{50:81e8},
        stats: {health: 11000e8, attack: 10500e8, agility:3950e8, attack_speed: 1.8, defense:3300e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.010},
            {item_name: "极冰骨髓", chance:0.015},
            //900B
        ],
    });
    enemy_templates["蓝泽追光者"] = new Enemy({
        name: "Blue Marsh Light Chaser", 
        description: "Is this... truly... a place we were meant to tread...", 
        xp_value: 225851433717, 
        rank: 4416,
        image: "image/enemy/E4416.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 ++</b></span>",
        size: "small",
        tags: [],
        spec: [31,40],
        stats: {health: 180000e8, attack: 7200e8, agility:4100e8, attack_speed: 1.8, defense:4000e8}, //血量200%
        loot_list: [
            {item_name: "神话红宝石", chance:0.03},
            {item_name: "魔力布匹", chance:0.02},
            {item_name: "极冰骨髓", chance:0.006},
            //1.6U
        ],
    });
    enemy_templates["亮青水晶"] = new Enemy({
        name: "Bright Cyan Crystal", 
        description: "A rather fragile amplification crystal. Key material for the [Blood Peak Limiter]...", 
        xp_value: 225851433717, 
        rank: 4501,
        image: "image/enemy/E4501.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [11],
        stats: {health: 1e8, attack: 1e8, agility:1e8, attack_speed: 0.1, defense:6300e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "亮青碎片", chance:0.018},
            //1.6U
        ],
    });
    enemy_templates["鲜红水晶"] = new Enemy({
        name: "Bright Red Crystal", 
        description: "A rather sturdy amplification crystal. Key material for the [Blood Peak Amplifier]...", 
        xp_value: 365435296162, 
        rank: 4502,
        image: "image/enemy/E4502.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 +</b></span>",
        spec: [11],
        stats: {health: 1e8, attack: 1e8, agility:1e8, attack_speed: 0.1, defense:8888e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.010},
            {item_name: "鲜红碎片", chance:0.022},
            //2.8U
        ],
    });
    enemy_templates["翩然蝶仙"] = new Enemy({
        name: "Fluttering Butterfly Fairy", 
        description: "A [Red Fiend] that hasn't turned dark. Without Fire-Blowing Palm it instantly became roadside fodder... gotta learn that skill sooner or later!", 
        rank: 4503,
        xp_value: 225851433717, 
        image: "image/enemy/E4503.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [30],
        spec_value:{30:1},
        stats: {health: 52.56e12, attack: 13140e8, agility:4500e8, attack_speed: 1.8, defense:5200e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "C4·能量核心", chance:0.015},
            {item_name: "鲜红碎片", chance:0.006},
            //1.6U
        ],
    });
    enemy_templates["红宝石近卫"] = new Enemy({
        name: "Ruby Guard", 
        description: "We still don't know why a ruby shield has such absurd defense. But maybe it's the next name in a cultivation system like Gold-Blue Jade-Amethyst?", 
        rank: 4504,
        xp_value: 225851433717, 
        image: "image/enemy/E4504.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [],
        stats: {health: 144e12, attack: 9400e8, agility:4750e8, attack_speed: 1.8, defense:5500e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "灰暗军魂", chance:0.005},
            {item_name: "鲜红碎片", chance:0.008},
            //1.6U
        ],
    });
    enemy_templates["心火红茸茸"] = new Enemy({
        name: "Heart-Fire Red Fluffy", 
        description: "The reworked Illusion usually still works as intended... but with this tiny frame it drops dead before three rounds are up, taking less damage!", 
        rank: 4505,
        xp_value: 225851433717, 
        image: "image/enemy/E4505.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [13,27],
        stats: {health: 21.6e12, attack: 9000e8, agility:5000e8, attack_speed: 1.8, defense:5400e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "C4·能量核心", chance:0.022},
            {item_name: "血凝晶", chance:0.005},
            //1.6U
        ],
    });
    enemy_templates["报春红食人花"] = new Enemy({
        name: "Spring-Heralding Red Man-Eater", 
        description: "Spring is here, the season when adventurers randomly spawn~ These adventurers are the easiest to fool: they charge in thinking there's a heavenly treasure.", 
        rank: 4506,
        xp_value: 225851433717, 
        image: "image/enemy/E4506.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [7],
        stats: {health: 26.66e12, attack: 11560e8, agility:5250e8, attack_speed: 1.8, defense:5750e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "血凝晶", chance:0.011},
            //1.6U
        ],
    });
    enemy_templates["红角邪恶触触"] = new Enemy({
        name: "Red-Horned Evil Tentacle", 
        description: "Against a BOSS with this trait you could temporarily switch to Flower Sea... but for a regular mob, no need!", 
        rank: 4507,
        xp_value: 225851433717, 
        image: "image/enemy/E4507.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [69],
        stats: {health: 192e12, attack: 1e8, agility:5500e8, attack_speed: 1.8, defense:5550e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "亮青碎片", chance:0.020},
            //1.6U
        ],
    });
    enemy_templates["炽热幽闻藤"] = new Enemy({
        name: "Scorching Ghost Vine", 
        xp_value: 225851433717, 
        description: "Hehe, sneaking extra attack speed onto Fire-Blowing Palm — what a lovely thing.", 
        rank: 4508,
        image: "image/enemy/E4508.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [66],
        stats: {health: 44e12, attack: 10500e8, agility:5750e8, attack_speed: 2.1, defense:4000e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "鲜红碎片", chance:0.014},
            //1.6U
        ],
    });
    enemy_templates["大眼烧烤鱼"] = new Enemy({
        name: "Big-Eyed Grilled Fish",
        xp_value: 225851433717, 
        description: "A big-eyed octopus that grew strong through the blood-essence path. At least its flesh energy is too mixed to be useful, so nobody will carve it up like in the Barrier Lake...", 
        rank: 4509,
        image: "image/enemy/E4509.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [67],
        stats: {health: 217.8e12, attack: 11000e8, agility:6000e8, attack_speed: 1.8, defense:3000e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "血凝晶", chance:0.007},
            {item_name: "C4·能量核心", chance:0.016},
            //1.6U
        ],
    });
    enemy_templates["红甲射箭小队"] = new Enemy({
        name: "Red-Armored Archer Squad",
        xp_value: 225851433717, 
        description: "So you're telling me ten Nimbus 4s combined are still only Nimbus 4 strength? Obviously the other 9 shoot while one dodges! Then one dies and 9 run off...", 
        rank: 4510,
        image: "image/enemy/E4510.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 [x10?]</b></span>",
        spec: [60,29,61],
        spec_value:{29:1e12},
        stats: {health: 95e12, attack: 9500e8, agility:6250e8, attack_speed: 1.8, defense:4200e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "灰暗军魂", chance:0.006},
            {item_name: "鲜红碎片", chance:0.010},
            //1.6U
        ],
    });
    enemy_templates["灰暗双剑小队"] = new Enemy({
        name: "Gloom Twin-Sword Squad",
        xp_value: 533162911730, 
        description: "Powerhouses from the [Gloom Territory] battlefield, believers in the myth that speed is unbeatable. Now THIS looks like a squad... two stages up plus a plus sign!", 
        rank: 4511,
        image: "image/enemy/E4511.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 + [x10]</b></span>",
        spec: [6,61],
        spec_value:{29:1e12},
        stats: {health: 130e12, attack: 14000e8, agility:6500e8, attack_speed: 1.8, defense:6000e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.01},
            {item_name: "灰暗军魂", chance:0.016},
            {item_name: "亮青碎片", chance:0.015},
            //2.8U
        ],
    });
    enemy_templates["红野人战士"] = new Enemy({
        name: "Red Savage Warrior",
        xp_value: 225851433717, 
        description: "Seems to be some mass-produced modified warrior with all-round abilities. Middling for its stage.", 
        rank: 4512,
        image: "image/enemy/E4512.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [3],
        stats: {health: 273.8e12, attack: 9300e8, agility:6750e8, attack_speed: 1.8, defense:4900e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "C4·能量核心", chance:0.010},
            {item_name: "鲜红碎片", chance:0.008},
            //1.6U
        ],
    });
    enemy_templates["品红野人战士"] = new Enemy({
        name: "Magenta Savage Warrior",
        xp_value: 365435296162, 
        description: "Seems to be some mass-produced modified warrior focused on brute offense. Fairly strong for its stage.", 
        rank: 4513,
        image: "image/enemy/E4513.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 +</b></span>",
        spec: [6],
        stats: {health: 300e12, attack: 12000e8, agility:7000e8, attack_speed: 1.8, defense:1e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.010},
            {item_name: "C4·能量核心", chance:0.020},
            {item_name: "鲜红碎片", chance:0.012},
            //2.8U
        ],
    });
    enemy_templates["树莓龙勇士"] = new Enemy({
        name: "Raspberry Dragon Champion",
        xp_value: 225851433717, 
        description: "Where... did you get the confidence to try capturing Neko? How is this different from polluting the enemy pool...", 
        rank: 4514,
        image: "image/enemy/E4514.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        spec: [3],
        stats: {health: 222e12, attack: 12250e8, agility:7250e8, attack_speed: 1.8, defense:4400e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.003},
            {item_name: "灰暗军魂", chance:0.014},
            //1.6U
        ],
    });
    enemy_templates["鲑红腐殖质"] = new Enemy({
        name: "Salmon-Red Humus",
        xp_value: 365435296162, 
        description: "Ugh... is this Great Blue King's territory hell...? Why are there so many horrifying flesh creatures... without enough agility you'll be swallowed in an instant.", 
        rank: 4515,
        image: "image/enemy/E4515.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 +</b></span>",
        spec: [21,54],
        spec_value:{21:9000e8},
        stats: {health: 2000e12, attack: 12250e8, agility:7500e8, attack_speed: 1.8, defense:4400e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.010},
            {item_name: "血凝晶", chance:0.012},
            {item_name: "C4·能量核心", chance:0.020},
            //2.8U
        ],
    });
    enemy_templates["红巨人番队"] = new Enemy({
        name: "Red Giant Brigade",
        xp_value: 1258626902500, 
        description: "A vast, teeming sea of giants. Their attacks look painful — and they're no picnic either.", 
        rank: 4516,
        image: "image/enemy/E4516.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 [x100]</b></span>",
        spec: [64,26],
        stats: {health: 304.2e12, attack: 12800e8, agility:7750e8, attack_speed: 1.8, defense:6500e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.010},
            {item_name: "灰暗军魂", chance:0.024},
            //2.8U
        ],
    });
    enemy_templates["撼瀚野熊"] = new Enemy({
        name: "Vast-Shaking Wild Bear",
        xp_value: 591286729879, 
        description: "By combined ATK/DEF standards you could be rated 3+ pinnacle / 4+ early... but your HP is too thin! And no mechanics! Rejected~ Silly Wild Bear!", 
        rank: 4517,
        image: "image/enemy/E4517.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [],
        stats: {health: 40e12, attack: 100000e8, agility:8000e8, attack_speed: 1.8, defense:5000e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.025},
            {item_name: "血凝晶", chance:0.019},
            {item_name: "亮青碎片", chance:0.031},
            //5U
        ],
    });
    enemy_templates["大红蜕钳蝎"] = new Enemy({
        name: "Great Red Molting Pincer Scorpion",
        xp_value: 365435296162, 
        description: "Good heavens, Lord Deadline... I was going to move the Red Servant Imp over here, but probably no need now. Actually, if your attack is too low to break its defense, you won't get hit by it (?", 
        rank: 4518,
        image: "image/enemy/E4518.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 +</b></span>",
        spec: [62],
        stats: {health: 466e12, attack: 16000e8, agility:8250e8, attack_speed: 1.8, defense:9000e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.010},
            {item_name: "血凝晶", chance:0.02},
            //2.8U
        ],
    });
    enemy_templates["红白闪"] = new Enemy({
        name: "Red-White Flash",
        xp_value: 365435296162, 
        description: "If you can't break Spirit Flash you probably can't break its defense... looks like the one above caps your attack, but it's actually me, Red-White Princess!", 
        rank: 4519,
        image: "image/enemy/E4519.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 +</b></span>",
        spec: [23],
        stats: {health: 81.92e12, attack: 10240e8, agility:8500e8, attack_speed: 1.8, defense:7700e8}, //血量200%
        loot_list: [
            {item_name: "神话绿宝石", chance:0.010},
            {item_name: "C4·能量核心", chance:0.056},
            //2.8U
        ],
    });
    //4-6
    
    enemy_templates["暗茸茸"] = new Enemy({
        name: "Dark Fluffy",
        xp_value: 591286729879, 
        description: "Looks weak, but its effective stats reach 2.5+ — five-sixths of the way to Nimbus Rank: Stage 5...", 
        rank: 4601,
        image: "image/enemy/E4601.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [8],
        spec_value:{8:40},
        stats: {health: 198e12, attack: 26010e8, agility:10000e8, attack_speed: 1.9, defense:9610e8}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "玄铁母锭", chance:0.026},
            //5U
        ],
    });
    enemy_templates["银白穿心之刃"] = new Enemy({
        name: "Silver-White Heart-Piercing Blade",
        xp_value: 591286729879, 
        description: "How did you sneak in here? Your stats don't even reach the 1+ line — you only get a plus sign thanks to [Hardening]!", 
        rank: 4602,
        image: "image/enemy/E4602.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 +</b></span>",
        spec: [63],
        stats: {health: 184.32e12, attack: 1.849e12, agility:1.1e12, attack_speed: 1.9, defense:0.8e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.003},
            {item_name: "C4·能量核心", chance:0.061},
            //2.8U
        ],
    });
    enemy_templates["暗茸茸战士"] = new Enemy({
        name: "Dark Fluffy Warrior",
        xp_value: 591286729879, 
        description: "Let most of its prized Weaken degenerate away for a few base stats! How can a Fluffy be this dumb.", 
        rank: 4603,
        image: "image/enemy/E4603.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [8],
        spec_value:{8:10},
        stats: {health: 320e12, attack: 3.364e12, agility:1.2e12, attack_speed: 1.9, defense:1.089e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "玄铁母锭", chance:0.022},
            //5U
        ],
    });
    enemy_templates["银茸茸聚落"] = new Enemy({
        name: "Silver Fluffy Settlement",
        xp_value: 29712150730000, 
        description: "Note that some skill XP ignores the under-level penalty. The 10,000x XP treasure monster makes its grand entrance!", 
        rank: 4604,
        image: "image/enemy/E4604.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10000]</b></span>",
        spec: [72],
        stats: {health: 700e12, attack: 2.6e12, agility:1.3e12, attack_speed: 1.9, defense:1.1e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.003},
            {item_name: "灰暗军魂", chance:0.027},
            //2.8U[C4+1]
        ],
    });
    enemy_templates["欺诈面具人"] = new Enemy({
        name: "Deceitful Masked Man",
        xp_value: 591286729879, 
        description: "Wheel Edge fanatics are in trouble now. We urgently need some kind of defensive item...", 
        rank: 4605,
        image: "image/enemy/E4605.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [9],
        stats: {health: 150e12, attack: 4.1e12, agility:1.4e12, attack_speed: 1.9, defense:1.4e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "虔心沉淀物", chance:0.016},
            //5U
        ],
    });
    enemy_templates["破败狩魂人"] = new Enemy({
        name: "Ruined Soul Hunter",
        xp_value: 591286729879, 
        description: "Practically every zone has a troublemaker like this. Even crushing stats can't clear the screen in one hit... so it's about time for an eight-target attack!", 
        rank: 4606,
        image: "image/enemy/E4606.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [60],
        stats: {health: 840e12, attack: 2.8e12, agility:1.5e12, attack_speed: 1.9, defense:1.25e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "虔心沉淀物", chance:0.018},
            //5U
        ],
    });
    enemy_templates["蒙面将军"] = new Enemy({
        name: "Masked General",
        xp_value: 591286729879, 
        description: "The Thirteen Axes' leader served under him as a kid. One stat alone reaches the 2+ line — greatness needs no words.", 
        rank: 4607,
        image: "image/enemy/E4607.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [4],
        stats: {health: 600e12, attack: 5.041e12, agility:1.6e12, attack_speed: 1.9, defense:1e8}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "鲜红碎片", chance:0.022},
            {item_name: "虔心沉淀物", chance:0.01},
            //5U
        ],
    });
    enemy_templates["基岩"] = new Enemy({
        name: "Bedrock",
        xp_value: 591286729879, 
        description: "Where's your Stalwart... and your HP is so low. Do you even deserve a name that stands for invincibility?!", 
        rank: 4608,
        image: "image/enemy/E4608.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [],
        stats: {health: 153.6e12, attack: 4.2e12, agility:1.7e12, attack_speed: 1.9, defense:2.1e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "玄铁母锭", chance:0.025},
            //5U
        ],
    });
    enemy_templates["童面狮心匪"] = new Enemy({
        name: "Child-Faced Lionheart Bandit",
        xp_value: 591286729879, 
        description: "An enemy that tries to gain the upper hand by delaying your attacks. If it summons one of its own kind, the fun really starts...", 
        rank: 4609,
        image: "image/enemy/E4609.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [66,60],
        stats: {health: 660e12, attack: 4.6e12, agility:1.8e12, attack_speed: 1.9, defense:1.024e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "虔心沉淀物", chance:0.02},
            //5U
        ],
    });
    enemy_templates["破败堕落法师"] = new Enemy({
        name: "Ruined Fallen Mage",
        xp_value: 591286729879, 
        description: "Really quite strong for its stage. If you insist on calling it fallen... maybe a successful advancement would have made it the Mithril-Rank Mage?", 
        rank: 4610,
        image: "image/enemy/E4610.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [0,3],
        stats: {health: 300e12, attack: 1.8e12, agility:1.9e12, attack_speed: 1.9, defense:1.8e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "C4·能量核心", chance:0.04},
            {item_name: "灰暗军魂", chance:0.025},
            //5U
        ],
    });
    enemy_templates["破败牛头"] = new Enemy({
        name: "Ruined Bullhead",
        xp_value: 591286729879, 
        description: "Just a minotaur that exists to soak damage. It left home without even remembering the 'man' half of itself...", 
        rank: 4611,
        image: "image/enemy/E4611.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [],
        stats: {health: 1160e12, attack: 3.844e12, agility:2.0e12, attack_speed: 1.9, defense:1.764e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "鲜红碎片", chance:0.04},
            //5U
        ],
    });
    enemy_templates["破败石人王"] = new Enemy({
        name: "Ruined Stone Golem King",
        xp_value: 591286729879, 
        description: "The first enemy with King in its name that isn't BOSS-class... the Icicle Fish King doesn't count! Neko has reached the point where she can chop down kings like vegetables.", 
        rank: 4612,
        image: "image/enemy/E4612.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [5,51],
        stats: {health: 700e12, attack: 5e12, agility:2.1e12, attack_speed: 1.9, defense:2e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "玄铁母锭", chance:0.035},
            //5U
        ],
    });
    enemy_templates["深渊幽灵"] = new Enemy({
        name: "Abyss Ghost",
        xp_value: 591286729879, 
        description: "In certain other games a monster like this would surely have thin HP and 99% phasing. Neko doesn't do that phasing stuff... so it's been converted to equivalent HP for you! Thank you, Neko!", 
        rank: 4613,
        image: "image/enemy/E4613.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 ++</b></span>",
        spec: [],
        stats: {health: 2560e12, attack: 3.84e12, agility:2.2e12, attack_speed: 1.9, defense:1.6e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.010},
            {item_name: "虔心沉淀物", chance:0.021},
            //5U
        ],
    });
    enemy_templates["魔灵僵尸茸茸"] = new Enemy({
        name: "Demon-Spirit Zombie Fluffy",
        xp_value: 956722026041, 
        description: "Unexpectedly, the Nimbus 5 gatekeeper is very strong. Not a single Nimbus 4 managed to reach 3+, and its drops rival a Nimbus 5's...", 
        rank: 4614,
        image: "image/enemy/E4614.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5</b></span>",
        spec: [13,34],
        stats: {health: 2178e12, attack: 4.7e12, agility:2.3e12, attack_speed: 1.9, defense:2.1e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.025},
            {item_name: "灰暗军魂", chance:0.02},
            {item_name: "虔心沉淀物", chance:0.022},
            //9U
        ],
    });
    enemy_templates["破败混乱骑士"] = new Enemy({
        name: "Ruined Chaos Knight",
        xp_value: 956722026041, 
        description: "Head spinning... say, these two abilities won't conflict, will they?", 
        rank: 4615,
        image: "image/enemy/E4615.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5</b></span>",
        spec: [8,9],
        spec_value:{8:10},
        stats: {health: 1357.8e12, attack: 4.56e12, agility:2.4e12, attack_speed: 1.9, defense:2.34e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.025},
            {item_name: "灰暗军魂", chance:0.05},
            {item_name: "玄铁母锭", chance:0.02},
            //9U
        ],
    });
    enemy_templates["狂妒的勇士"] = new Enemy({
        name: "Madly Jealous Hero",
        xp_value: 956722026041, 
        description: "\"There's no such thing as burst like that.\" \"You're just scared.\"", 
        rank: 4616,
        image: "image/enemy/E4616.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5</b></span>",
        spec: [7,22],
        stats: {health: 1555.4e12, attack: 5.4e12, agility:2.5e12, attack_speed: 1.9, defense:2.22e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.025},
            {item_name: "C4·能量核心", chance:0.06},
            {item_name: "虔心沉淀物", chance:0.02},
            //9U
        ],
    });
    enemy_templates["破败铁卫C5"] = new Enemy({
        name: "Ruined Iron Guard C5",
        xp_value: 956722026041, 
        description: "And which tech civilization's mass-produced robot are you... Repeating this one last time: a monster showing up twice in the floor manual is not a bug, it's a spawn-rate adjustment.", 
        rank: 4617,
        image: "image/enemy/E4617.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5</b></span>",
        spec: [6],
        stats: {health: 1800e12, attack: 4.9e12, agility:2.6e12, attack_speed: 1.9, defense:1.8e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.025},
            {item_name: "玄铁母锭", chance:0.04},
            //9U
        ],
    });
    enemy_templates["破败刽子手"] = new Enemy({
        name: "Ruined Executioner",
        xp_value: 956722026041, 
        description: "Lightning five-hit whip~ No wait, it's not that slow: 1.9spd with 7-Strike is roughly 16th-note alternation at 200bpm.", 
        rank: 4618,
        image: "image/enemy/E4618.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5 +</b></span>",
        spec: [33],
        spec_value:{33:7},
        stats: {health: 144.5e12, attack: 6.6e12, agility:2.7e12, attack_speed: 1.9, defense:3.3e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.055},
            {item_name: "血钻锭", chance:0.027},
            //9U
        ],
    });
    enemy_templates["破败游荡魔"] = new Enemy({
        name: "Ruined Wandering Demon",
        xp_value: 956722026041, 
        description: "A bit... weak? Or rather, the one above with 3.3z defense is absurdly strong. [WIP: if it still proves completely unbeatable in V3.52, I'll toss the one above into the next zone]", 
        rank: 4619,
        image: "image/enemy/E4619.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5</b></span>",
        spec: [],
        stats: {health: 3380e12, attack: 5.4e12, agility:2.8e12, attack_speed: 1.9, defense:2.809e12}, //血量200%
        loot_list: [
            {item_name: "不朽黄宝石", chance:0.025},
            {item_name: "鲜红碎片", chance:0.015},
            {item_name: "虔心沉淀物", chance:0.023},
            //9U
        ],
    });
    
    /*

C1 125'8626'9025          /203'6501'1074          exp
C2 329'5128'0099          /533'1629'1173          exp
C3 862'6757'1272          /1395'8386'2445         exp
C4 225851433717/365435296162/591286729879
C5 956722026041/1548008755920/2504730781961

9.0U/16U/28U
云霄4++线4.408z攻防和
6.9z(5)
10.03z 5+
14.59z 5++
21.2z(6)

强力技能可以适当抵扣





*/    
})();


//challenge enemies
(function(){
    enemy_templates["纳家待从[BOSS]"] = new Enemy({
        name: "Na Family Attendant [BOSS]",
        description: "A Na Family Attendant using its full power. Fighting on home turf means no holding back!",
        add_to_bestiary: true,
        xp_value: 13, 
        rank: 1199,
        image: "image/boss/B1101.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle</b></span>",
        size: "small",
        spec: [5],
        tags: [],
        stats: {health: 3444, attack: 111, agility: 60, attack_speed: 1.1, defense: 44}, //可能改动
        loot_list: [
            {item_name: "初始红宝石", chance:1.0},
            {item_name: "初始红宝石", chance:1.0},
            {item_name: "初始蓝宝石", chance:1.0},
            {item_name: "初始蓝宝石", chance:1.0},//固定掉落
        ],
    });
    enemy_templates["百家小卒[BOSS]"] = new Enemy({
        name: "Hundred Clans Pawn [BOSS]",
        description: "A Hundred Clans Pawn going all-out to seize the secret technique.",
        add_to_bestiary: true,
        xp_value: 13, 
        rank: 1298,
        image: "image/boss/B1201.png",
        realm: "<span class=realm_basic><b>Myriad Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [2],
        tags: [],
        stats: {health: 6600, attack: 144, agility: 90, attack_speed: 1.1, defense: 60}, //与原作相同
        loot_list: [
            {item_name: "银钱", chance: 1},
            {item_name: "银钱", chance: 1},
            //奖励在秘法石碑后面
        ],
    });
    enemy_templates["腐蚀质石精[BOSS]"] = new Enemy({
        name: "Corrosive Stone Spirit [BOSS]",
        description: "A large rock by the city gate. It harbors a natural hatred for humans and will fight to the death.",
        add_to_bestiary: true,
        xp_value: 34, 
        rank: 1299,
        image: "image/boss/B1202.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 17700, attack: 380, agility: 200, attack_speed: 1.2, defense: 160}, //可能改动
        loot_list: [
            {item_name: "初始绿宝石", chance:1.0},
            {item_name: "初始绿宝石", chance:1.0},
            {item_name: "毒液", chance: 1},
            {item_name: "毒液", chance: 1},
        ],
    });
    enemy_templates["百兰[BOSS]"] = new Enemy({
        name: "Bai Lan [BOSS]",
        description: "The man outside the city. He looks down on Neko, but his strength isn't much greater than Neko's.",
        add_to_bestiary: true,
        xp_value: 34, 
        rank: 1398,
        image: "image/boss/B1301.png",
        realm: "<span class=realm_basic><b>Tidal Rank: Expert</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 9000, attack: 540, agility: 200, attack_speed: 1.2, defense: 50}, //可能改动
        loot_list: [
            {item_name: "初始绿宝石", chance:1.0},
            {item_name: "初始绿宝石", chance:1.0},
        ],
    });
    enemy_templates["燕岗领佣兵[BOSS]"] = new Enemy({
        name: "Yangang Domain Mercenary [BOSS]",
        description: "A mercenary guarding the dungeon entrance, waiting for the right moment. Has already ambushed many cultivators and amassed considerable reserves.",
        add_to_bestiary: true,
        xp_value: 144, 
        rank: 1399,
        image: "image/boss/B1302.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 1</b></span>",
        size: "small",
        spec: [2],
        tags: [],
        stats: {health: 29900, attack: 1225, agility: 600, attack_speed: 1.2, defense: 400}, 
        loot_list: [
            //{item_name: "高级黄宝石", chance:1},
            //{item_name: "高级黄宝石", chance:1},
        ],
    });
    enemy_templates["地宫看门人[BOSS]"] = new Enemy({
        name: "Dungeon Gatekeeper [BOSS]",
        description: "Rumor has it, someone's out there stacking iron-quality skin layers...",
        add_to_bestiary: true,
        xp_value: 987, 
        rank: 1497,
        image: "image/boss/B1401.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3</b></span>",
        size: "small",
        spec: [28],
        tags: [],
        stats: {health: 270000, attack: 7500, agility: 5000, attack_speed: 1.2, defense: 3750}, 
        loot_list: [
            {item_name: "高级红宝石", chance:1},
            {item_name: "高级红宝石", chance:1},
            {item_name: "黑色刀币", chance:1},
        ],
    });
    
    enemy_templates["行走树妖[BOSS]"] = new Enemy({
        name: "Walking Tree Fiend [BOSS]",
        description: "A remarkably agile tree fiend. To get close, you must be prepared to take a charged lash from each of its 20 willow branches first!",
        add_to_bestiary: true,
        xp_value: 377, 
        rank: 1498,
        image: "image/boss/B1402.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2</b></span>",
        size: "small",
        spec: [16],
        tags: [],
        stats: {health: 135000, attack: 2900, agility: 2000, attack_speed: 1.2, defense: 1800}, 
        loot_list: [
            {item_name: "三月断宵", chance:1},
        ],
    });
    enemy_templates["深邃之影[BOSS]"] = new Enemy({
        name: "Shadow of the Deep [BOSS]",
        description: "A well-balanced elite wild beast, gatekeeper of the dungeon core.",
        add_to_bestiary: true,
        xp_value: 377, 
        rank: 1499,
        image: "image/boss/B1403.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2</b></span>",
        size: "small",
        spec: [17],
        tags: [],
        stats: {health: 81000, attack: 4800, agility: 2000, attack_speed: 1.2, defense: 2000}, 
        loot_list: [
            {item_name: "高级红宝石", chance:1},
            {item_name: "高级蓝宝石", chance:1},
            {item_name: "高级蓝宝石", chance:1},
        ],
    });
    
    enemy_templates["地下岩火[BOSS]"] = new Enemy({
        name: "Underground Lava [BOSS]",
        description: "Why is this trashy boss so fragile! Looks like it can be killed in one hit.",
        xp_value: 610, 
        rank: 1597,
        image: "image/boss/B1501.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 10800, attack:16000, agility: 5400, attack_speed: 1.2, defense: 4000}, 
        loot_list: [
            {item_name: "极品黄宝石", chance:1.00},
            //应为28X
        ],
    });
    enemy_templates["喵咕哩[BOSS]"] = new Enemy({
        name: "Nyaguri [BOSS]",
        description: "~Full·HP·True·God·Descends~ Powerful, no further words needed!",
        xp_value: 1587, 
        rank: 1598,
        image: "image/boss/B1502.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 3 +</b></span>",
        size: "small",
        spec: [21],
        spec_value:{21:8000},
        tags: [],
        stats: {health: 365000, attack:10040, agility: 8000, attack_speed: 1.2, defense: 2333}, 
        loot_list: [
        ],
    });
    enemy_templates["地宫养殖者[BOSS]"] = new Enemy({
        name: "Dungeon Breeder [BOSS]",
        id: "地宫养殖者[BOSS]",
        description: "The final boss of Act 1. You might not be able to beat 2-5 normally, thankfully there is the laser gun...",
        xp_value: 1346269,
        rank: 1599,
        image: "image/boss/B1503.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1</b></span>",
        size: "small",
        spec: [28],
        spec_value:{},
        tags: [],
        stats: {health: 120000000, attack:4000000, agility: 800000, attack_speed: 1.0, defense: 600000}, 
        loot_list: [],
    });
    enemy_templates["百家近卫[BOSS]"] = new Enemy({
        name: "Baifang's Guard [BOSS]",
        description: "The guard accompanying Baifang. Why would the young master bring a guard weaker than himself...",
        xp_value: 7575, 
        rank: 2198,
        image: "image/boss/B2101.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 5</b></span>",
        size: "small",
        spec: [33],
        spec_value:{33:6},
        tags: [],
        stats: {health: 2000000, attack:44000, agility: 24000, attack_speed: 1.2, defense: 22000}, 
        loot_list: [{item_name:"极品蓝宝石",chance:1.00}],
    });
    enemy_templates["百方[荒兽森林 ver.][BOSS]"] = new Enemy({
        name: "Baifang [Wild Beast Forest ver.] [BOSS]",
        description: "Only two tiers below the spaceship version of Baifang, yet stats are 20+ times weaker. The gap in late Earth Rank is just too massive.",
        xp_value: 46368, 
        rank: 2199,
        image: "image/boss/B2102.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [32,34],
        spec_value:{},
        tags: [],
        stats: {health: 38400000, attack:192000, agility: 96000, attack_speed: 1.2, defense: 63000}, 
        loot_list: [{item_name:"玻璃小炮",chance:1.00}],
    });
    enemy_templates["威武武士[BOSS]"] = new Enemy({
        name: "Mighty Warrior [BOSS]",
        description: "Well, this is what they call trespassing... How did the 2-4 warrior end up here!",
        xp_value: 46368, 
        rank: 2297,
        image: "image/boss/B2201.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 7500000, attack:370000, agility: 120000, attack_speed: 1.2, defense: 30000}, 
        loot_list: [{item_name:"极品绿宝石",chance:1.00},{item_name:"极品绿宝石",chance:1.00}],
    });
    enemy_templates["礁石灵[BOSS]"] = new Enemy({
        name: "Reef Spirit [BOSS]",
        description: "A hard rock blocking the path to Qingye Waterfall. Friendly reminder: normal attack multiplier is calculated after Fortify!",
        xp_value: 17711, 
        rank: 2298,
        image: "image/boss/B2202.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [1],
        spec_value:{},
        tags: [],
        stats: {health: 200, attack:88000, agility: 54000, attack_speed: 1.0, defense: 55000}, 
        loot_list: [],
    });
    enemy_templates["大门派杂役[BOSS]"] = new Enemy({
        name: "Major Sect Servant [BOSS]",
        description: "Worthy of a major sect, even the servants are this strong... the small-faction explorers from before were nearly broke!",
        xp_value: 17711, 
        rank: 2299,
        image: "image/boss/B2203.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 6</b></span>",
        size: "small",
        spec: [32,6],
        spec_value:{},
        tags: [],
        stats: {health: 3900000, attack:125000, agility: 60000, attack_speed: 1.2, defense: 15000}, 
        loot_list: [{item_name:"极品红宝石",chance:3.00}],
    });
    enemy_templates["秘境心火精灵[BOSS]"] = new Enemy({
        name: "Secret Realm Heart-Flame Spirit [BOSS]",
        id: "秘境心火精灵[BOSS]",
        description: "Already strong enough, and it uses a halo too... thankfully the halo can be removed!",
        xp_value: 46368, 
        rank: 2399,
        image: "image/boss/B2301.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7</b></span>",
        size: "small",
        spec: [27,13],
        spec_value:{},
        tags: [],
        stats: {health: 3200000, attack:280000, agility: 150000, attack_speed: 1.2, defense: 120000}, 
        loot_list: [{item_name:"极品绿宝石",chance:4.00}],
    });
    
    enemy_templates["蓝帽行者[BOSS]"] = new Enemy({
        name: "Blue-Hat Wanderer [BOSS]",
        description: "Wait... how much HP?!",
        xp_value: 75025, 
        rank: 2499,
        image: "image/boss/B2403.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [3,5],
        spec_value:{},
        tags: [],
        stats: {health: 150000000, attack:400000, agility: 250000, attack_speed: 1.2, defense: 40000}, 
        loot_list: [
        ],
    });
    enemy_templates["流云级魔法师[BOSS]"] = new Enemy({
        name: "Drifting Cloud Mage [BOSS]",
        description: "There is a damage-tanker up front, hehehehe~",
        xp_value: 75025, 
        rank: 2497,
        image: "image/boss/B2401.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [0,6],
        spec_value:{},
        tags: [],
        stats: {health: 2560000, attack:80000, agility: 260000, attack_speed: 1.2, defense: 240000}, 
        loot_list: [
        ],
    });
    enemy_templates["威武异衣士[BOSS]"] = new Enemy({
        name: "Mighty Exotic Warrior [BOSS]",
        description: "Can deal decent damage and also has damage-tanking ability. Seems quite important under 4-hit attacks.",
        xp_value: 75025, 
        rank: 2498,
        image: "image/boss/B2402.png",
        realm: "<span class=realm_terra><b>Earth Rank: Stage 7 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 22000000, attack:560000, agility: 270000, attack_speed: 1.2, defense: 90000}, 
        loot_list: [
        ],
    });

    
    enemy_templates["废墟追光者[BOSS]"] = new Enemy({
        name: "Ruin Light-Chaser [BOSS]",
        description: "Fighting head-on will likely get you demolished by the light-chasing. But the light-chasing only has 3 damage hits~",
        xp_value: 317811, 
        rank: 2599,
        image: "image/boss/B2501.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle</b></span>",
        size: "small",
        spec: [23,40],
        spec_value:{},
        tags: [],
        stats: {health: 102000000, attack:1600000, agility: 800000, attack_speed: 1.0, defense: 520000}, 
        loot_list: [{item_name:"殿堂蓝宝石",chance:4.00}],
    });
    
    enemy_templates["初级卫兵A9[BOSS]"] = new Enemy({
        name: "Junior Guard A9 [BOSS]",
        description: "Sublimation is such a troublesome insight... Crescent Moon Blessing or Magic Attack Potion, which do you prefer~",
        xp_value: 514229, 
        rank: 2699,
        image: "image/boss/B2601.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [37],
        spec_value:{},
        tags: [],
        stats: {health: 144000000, attack:3200000, agility: 1600000, attack_speed: 1.4, defense: 1250000}, 
        loot_list: [{item_name:"殿堂红宝石",chance:4.00}],
    });
    
    enemy_templates["百方[BOSS]"] = new Enemy({
        name: "Baifang [BOSS]",
        description: "This is the real one! Though the young master progresses a bit slowly compared to Neko~",
        xp_value: 514229, 
        rank: 2797,
        image: "image/boss/B2102.png",
        realm: "<span class=realm_terra><b>Earth Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [32,34],
        spec_value:{},
        tags: [],
        stats: {health: 77700000, attack:4560000, agility: 2000000, attack_speed: 1.2, defense: 700000}, 
        loot_list: [{item_name:"玻璃大炮",chance:1.00,quality:160}],
    });

    enemy_templates["空间三角B1[BOSS]"] = new Enemy({
        name: "Space Triangle B1 [BOSS]",
        description: "So huge! So hard to beat! But it's a bit slow.",
        xp_value: 2178309, 
        rank: 2798,
        image: "image/boss/B2702.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [6],
        spec_value:{},
        tags: [],
        stats: {health: 105000000, attack:6500000, agility: 4000000, attack_speed: 0.9, defense: 3500000}, 
        loot_list: [{item_name:"殿堂绿宝石",chance:2.00}],
    });
    
    enemy_templates["储存姬B1[BOSS]"] = new Enemy({
        name: "Storage Princess B1 [BOSS]",
        description: "Ha~ Self-destruct! Let's see who dares complain about HP-boosting gems now~",
        xp_value: 2178309, 
        rank: 2799,
        image: "image/boss/B2703.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [36],
        spec_value:{},
        tags: [],
        stats: {health: 361000000, attack:9990000, agility: 4800000, attack_speed: 1.2, defense: 3340000}, 
        loot_list: [{item_name:"殿堂绿宝石",chance:2.00},{item_name:"摩羽币",chance:33.00}],
    });

    enemy_templates["银色血眼B1[BOSS]"] = new Enemy({
        name: "Silver Blood-Eye B1 [BOSS]",
        description: "Guarding what could be called a [massive] treasure, as an important story milestone — it has been powered up!",
        xp_value: 2178309, 
        rank: 2897,
        image: "image/boss/B2801.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [1],
        spec_value:{},
        tags: [],
        stats: {health: 2800, attack: 1100e4, agility: 600e4, attack_speed: 1.2, defense: 600e4}, 
        loot_list: [
            {item_name: "高能凝胶", chance:999},
            {item_name: "A7·能量核心", chance:999},
            {item_name: "B1·能量核心", chance:333},
            {item_name: "进化结晶凝聚-一学就会", chance:1},
            //大概3-4B了？
        ],
    });
    
    enemy_templates["质子粉碎机B1[BOSS]"] = new Enemy({
        name: "Proton Smasher B1 [BOSS]",
        description: "Oh no — quark confinement has broken down —",
        xp_value: 2178309, 
        rank: 2898,
        image: "image/boss/B2802.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 1 +</b></span>",
        size: "small",
        spec: [7],
        spec_value:{},
        tags: [],
        stats: {health: 14400e4, attack: 960e4, agility: 680e4, attack_speed: 1.6, defense: 500e4}, 
        loot_list: [
        ],
    });
    
    enemy_templates["舰船中枢B6[BOSS]"] = new Enemy({
        name: "Ship Core B6 [BOSS]",
        id: "舰船中枢B6[BOSS]",
        description: "The main combat core of the B6 spaceship. Swift movement speed, formidable combat power. However, it is now time for the laser gun to shine.",
        xp_value: 165580141,
        rank: 2899,
        image: "image/boss/B2803.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [45],//10回合
        spec_value:{},
        tags: [],
        stats: {health: 4225e8, attack: 168100e4, agility: 1200e4, attack_speed: 1.0, defense: 0}, 
        loot_list: [
            {item_name: "B6·飞船核心", chance:1 ,ignore_luck:true},
        ],
    });
    enemy_templates["魅影幻姬[BOSS]"] = new Enemy({
        name: "Phantom Illusion Princess [BOSS]",
        description: "A wild beast skilled in illusions. Not particularly powerful itself, but can make people lose their way without them realizing. Also, the 10x fixed vouchers are mid Sky-rank kill rewards, while the 4x affected vouchers drop from two elite mercenaries.",
        xp_value: 24157817, 
        rank: 3199,
        image: "image/boss/B3101.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        size: "small",
        spec: [13,0],
        spec_value:{},
        tags: [],
        stats: {health: 4.9e8, attack: 7000e4, agility: 3200e4, attack_speed: 1.5, defense: 1800e4}, 
        loot_list: [
            {item_name: "荒兽凭证", chance:4},
            {item_name: "沼泽兽油", chance:0.2},
            //抢劫了两只精英佣兵
            {item_name: "史诗蓝宝石", chance:1},
            {item_name: "荒兽凭证", chance:10,ignore_luck:true},
            //本身的掉落
        ],
    });
    enemy_templates["蛮咕兽[BOSS]"] = new Enemy({
        name: "Brute Goo Beast [BOSS]",
        description: "A tough-skinned and thick-fleshed wild beast. What is that reckless fellow over there doing!",
        xp_value: 24157817, 
        rank: 3298,
        image: "image/boss/B3201.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4</b></span>",
        size: "small",
        spec: [13,0],
        spec_value:{},
        tags: [],
        stats: {health: 33.32e8, attack: 6000e4, agility: 4500e4, attack_speed: 1.2, defense:3000e4}, 
        loot_list: [
            {item_name: "史诗红宝石", chance:1},
        ],
    });
    enemy_templates["天空级凶兽[BOSS]"] = new Enemy({
        name: "Sky-Rank Wild Beast [BOSS]",
        description: "What a sloppy name... truly just another nameless face among wild beasts.",
        xp_value: 63245986, 
        rank: 3299,
        image: "image/boss/B3202.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 4 ++</b></span>",
        size: "small",
        spec: [20],
        spec_value:{},
        tags: [],
        stats: {health: 23e8, attack: 7000e4, agility: 5500e4, attack_speed: 1.2, defense:3500e4}, //血量200%
        loot_list: [
            {item_name: "史诗红宝石", chance:1},
            {item_name: "天空兽角", chance:4},
        ],
    });
    enemy_templates["探险者的怨恨[BOSS]"] = new Enemy({
        name: "Adventurer's Grudge [BOSS]", 
        description: "It has Time Lock and 200% HP, but 0 defense against a Normal Attack Multiplier~ crumbles instantly!", 
        xp_value: 102334155, 
        rank: 3397,
        image: "image/boss/B3301.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [12],
        spec_value:{},
        tags: [],
        stats: {health: 18e8, attack: 39690e4, agility: 9000e4, attack_speed: 1.5, defense:0e4}, //血量200%
        loot_list: [
            {item_name: "万载冰髓锭", chance:2},
            {item_name: "史诗绿宝石", chance:1},
        ],
    });
    enemy_templates["敌意猎兵[BOSS]"] = new Enemy({
        name: "Hostile Hunter [BOSS]", 
        description: "Not especially strong on its own... but six of them gang up on you.", 
        xp_value: 102334155, 
        rank: 3398,
        image: "image/boss/B3302.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +</b></span>",
        size: "small",
        spec: [],
        spec_value:{},
        tags: [],
        stats: {health: 60.5e8, attack: 2.2e8, agility: 1.2e8, attack_speed: 1.2, defense:1.1e8}, //血量200%
        loot_list: [
        ],
    });
    enemy_templates["敌意女巫[BOSS]"] = new Enemy({
        name: "Hostile Witch [BOSS]", 
        description: "Hides behind a big pack of hunters to ambush you! How scummy...", 
        xp_value: 165580141, 
        rank: 3399,
        image: "image/boss/B3303.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6</b></span>",
        size: "small",
        spec: [0],
        spec_value:{},
        tags: [],
        stats: {health: 134.48e8, attack: 2.16e8, agility: 1.4e8, attack_speed: 1.5, defense:1.08e8}, //血量200%
        loot_list: [
            {item_name: "史诗绿宝石", chance:2},
        ],
    });
    enemy_templates["敌意老人[BOSS]"] = new Enemy({
        name: "Hostile Elder [BOSS]", 
        description: "Can take a beating, but that's about all it can do.", 
        xp_value: 267914296, 
        rank: 3499,
        image: "image/boss/B3401.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +</b></span>",
        size: "small",
        spec: [5],
        spec_value:{},
        tags: [],
        stats: {health: 326.7e8, attack: 4.5e8, agility: 3.9e8, attack_speed: 1.4, defense:3.0e8}, //血量300%
        loot_list: [
            //280D
        ],
    });
    enemy_templates["竺虎[BOSS]"] = new Enemy({
        name: "Zhu Hu [BOSS]", 
        description: "Genuinely strong for his stage, but trying to beat Neko from below? Is something wrong with him?", 
        xp_value: 267914296, 
        rank: 3595,
        image: "image/boss/B3501.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 5 +++</b></span>",
        size: "small",
        spec: [23],
        spec_value:{},
        tags: [],
        stats: {health: 1012.5e8, attack: 8.5e8, agility: 4.5e8, attack_speed: 1.4, defense:2.4e8}, //血量500%
        loot_list: [
            {item_name: "传说黄宝石", chance:1},
        ],
    });
    enemy_templates["莫尔[BOSS]"] = new Enemy({
        name: "Mo'er [BOSS]", 
        description: "A good person in the Water Prison. Truly touching...", 
        xp_value: 433494437, 
        rank: 3596,
        image: "image/boss/B3502.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 ++</b></span>",
        size: "small",
        spec: [50],
        spec_value:{50:0.16e8},
        tags: [],
        stats: {health: 1624.5e8, attack: 7.7e8, agility: 6.0e8, attack_speed: 1.2, defense:3.3e8}, //血量500%
        loot_list: [
            {item_name: "传说黄宝石", chance:2},
        ],
    });
    enemy_templates["秋兴[BOSS]"] = new Enemy({
        name: "Qiuxing [BOSS]", 
        description: "Power Ranking powerhouse [Fallen Leaf Blade]. Currently third — not anymore, once you're reading this.", 
        xp_value: 701408733, 
        rank: 3597,
        image: "image/boss/B3503.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +++</b></span>",
        size: "small",
        spec: [46,32],
        tags: [],
        stats: {health: 1250e8, attack: 10.5e8, agility: 9.0e8, attack_speed: 1.4, defense:8.4e8}, //血量500%
        loot_list: [
        ],
    });
    enemy_templates["蓝柒[放水 ver.][BOSS]"] = new Enemy({
        name: "Lanqi [Holding Back ver.][BOSS]", 
        description: "Publisher of the Power Ranking, with overwhelming strength. Though here she only used one of her three Domain stages...", 
        xp_value: 701408733, 
        rank: 3598,
        image: "image/boss/B3504.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 +++</b></span>",//真正实力：天空级六阶 [IV].(3个加号以上换用罗马数字)
        size: "small",
        spec: [0],
        tags: [],
        stats: {health: 1512.5e8, attack: 12.25e8, agility: 10.8e8, attack_speed: 1.6, defense:6.76e8}, //血量500%
        loot_list: [
            {item_name: "传说红宝石", chance:2,ignore_luck:true},
        ],
    });
    enemy_templates["蓝柒[BOSS]"] = new Enemy({
        name: "Lanqi [BOSS]", 
        description: "Publisher of the Power Ranking, with overwhelming strength. With all her Domains unleashed she's terrifyingly strong, even beyond the 3+ realm...", 
        xp_value: 1134903170, 
        rank: 3599,
        image: "image/boss/B3504.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 6 [IV]</b></span>",
        size: "small",
        spec: [0,7,42],
        tags: [],
        stats: {health: 4356e8, attack: 17.64e8, agility: 14.4e8, attack_speed: 1.7, defense:10.24e8}, //血量10x
        loot_list: [
            {item_name: "传说红宝石", chance:4,ignore_luck:true},
        ],
    });
    enemy_templates["怪物手册[BOSS]"] = new Enemy({
        name: "Bestiary [BOSS]", 
        description: "Why did the Bestiary come to life?! Also, doesn't Oppression become a burden even more easily than Suppress...", 
        xp_value: 2971215073, 
        rank: 3697,
        image: "image/boss/B3601.png",
        realm: "<span class=realm_sky><b>Sky Rank: Stage 8 ++</b></span>",
        size: "small",
        spec: [9,51],
        tags: [],
        stats: {health: 12340e8, attack: 36e8, agility: 21e8, attack_speed: 1.3, defense:21e8}, //血量10x
        loot_list: [
            {item_name: "传承水晶·橙", chance:2,ignore_luck:true},
            {item_name: "传承水晶·白", chance:2,ignore_luck:true},
            {item_name: "传承水晶·粉", chance:2,ignore_luck:true},
            {item_name: "传承水晶·绿", chance:2,ignore_luck:true},
            {item_name: "传承水晶·蓝", chance:2,ignore_luck:true},
        ],
    });
    enemy_templates["心魔木偶[SP]"] = new Enemy({
        name: "Inner Demon Puppet [SP]", 
        description: "A puppet infused with power by a higher-dimensional being. Once Pseudo-Oppression is tested, it can clock out!", 
        xp_value: 4807526976, 
        rank: 3698,
        image: "image/spec/fishmark.png",
        realm: "<span class=realm_basic><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [52],
        tags: [],
        stats: {health: 9999e12, attack: 113.56e8, agility: 44.4e8, attack_speed: 1.0, defense:1e4}, 
        loot_list: [
            {item_name: "宇宙币", chance:168,ignore_luck:true},
        ],
    });
    
    enemy_templates["心魔[BOSS]"] = new Enemy({
        name: "Inner Demon [BOSS]", 
        description: "I kept some sync so you'd know you're fighting an Inner Demon. It still gets bullied by Suppression comprehension, though!", 
        xp_value: 2971215073, 
        rank: 3699,
        image: "image/boss/B3602.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle</b></span>",
        size: "small",
        spec: [33,52,53],
        spec_value:{33:13},
        tags: [],
        stats: {health: 44440e8, attack: 1e4, agility: 44.4e8, attack_speed: 1.0, defense:1e4}, //血量10x
        loot_list: [
        ],
    });
    enemy_templates["喵咕啦[BOSS]"] = new Enemy({
        name: "Meowgula [BOSS]", 
        description: "The color really does look like big sis's clothes... this is no time to think about that!", 
        xp_value: 4807526976, 
        rank: 3791,
        image: "image/boss/B3701.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [21],
        spec_value:{21:60e8},
        tags: [],
        stats: {health: 22220e8, attack: 1e4, agility: 50e8, attack_speed: 1.5, defense:37.5e8}, //血量20x(x)原创属性！
        loot_list: [
        ],
    });
    enemy_templates["不可能三角B9[BOSS]"] = new Enemy({
        name: "Impossible Triangle B9 [BOSS]", 
        description: "A pure stat-check monster. I'm guessing anyone who's made it here isn't too scared of it.", 
        xp_value: 4807526976, 
        rank: 3792,
        image: "image/boss/B3702.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 60500e8, attack: 77e8, agility: 60e8, attack_speed: 1.6, defense:48e8}, //血量20x
        loot_list: [
        ],
    });
    enemy_templates["末世天骄[BOSS]"] = new Enemy({
        name: "Apocalypse Prodigy [BOSS]", 
        description: "A remnant soul of a genius from the Apocalypse Secret Realm. Over the long ages it lost 99.9999% of its power, leaving only <span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>...", 
        xp_value: 7778742049, 
        rank: 3793,
        image: "image/boss/B3703.png",
        realm: "<span class=realm_cloudy><del><b>Nimbus Rank: Pinnacle [XII]</b><del>Nimbus Rank: Stage 1 --</span>",
        size: "small",
        spec: [51,15,34],
        tags: [],
        stats: {health: 119960e8, attack: 120e8, agility: 70e8, attack_speed: 1.2, defense:20e8}, //血量20x
        loot_list: [
            {item_name: "传承水晶·粉", chance:60,ignore_luck:true},
        ],
    });
    enemy_templates["狠咕兽[BOSS]"] = new Enemy({
        name: "Fierce Gu Beast [BOSS]", 
        description: "Good thing it's not the big-gem version of the Special Gu Beast. Another stat-check monster — perfectly ordinary, right?", 
        xp_value: 7778742049, 
        rank: 3794,
        image: "image/boss/B3704.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle ++</b></span>",
        size: "small",
        spec: [],
        tags: [],
        stats: {health: 111110e8, attack: 110e8, agility: 75e8, attack_speed: 1.5, defense:55e8}, //血量20x
        loot_list: [
        ],
    });
    enemy_templates["心魔之主[BOSS]"] = new Enemy({
        name: "Lord of Inner Demons [BOSS]", 
        description: "A regular Nimbus Rank: Stage 1 corresponds to Sky Rank: Pinnacle +++. Clearly this Inner Demon did not break through normally... its realm is unstable, even on the verge of collapsing.", 
        xp_value: 7778742049, 
        rank: 3795,
        image: "image/boss/B3705.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1 -</b></span>",
        size: "small",
        spec: [36,52],
        tags: [],
        stats: {health: 162000e8, attack: 180e8, agility: 120e8, attack_speed: 1.5, defense:60e8}, //血量20x
        loot_list: [
        ],
    });
    enemy_templates["心之灵·禁锢[BOSS]"] = new Enemy({
        name: "Heart Spirit: Confinement [BOSS]", 
        description: "A Nimbus Rank powerhouse shortlisted by Zuo'a as a [Vessel].", 
        xp_value: 12586269025, 
        rank: 3796,
        image: "image/boss/B3706.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [56,59],
        tags: [],
        stats: {health: 28800e8, attack: 160e8, agility: 150e8, attack_speed: 1.5, defense:130e8}, //血量20x
        loot_list: [
        ],
    });
    enemy_templates["心之灵·滋生[BOSS]"] = new Enemy({
        name: "Heart Spirit: Proliferation [BOSS]", 
        description: "A Nimbus Rank powerhouse shortlisted by Zuo'a as a [Vessel].", 
        xp_value: 12586269025, 
        rank: 3797,
        image: "image/boss/B3707.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [55,57,59],
        spec_value: {55:20e15},
        tags: [],
        stats: {health: 22400e8, attack: 210e8, agility: 180e8, attack_speed: 1.5, defense:124e8}, //血量20x
        loot_list: [
        ],
    });
    enemy_templates["心之灵·暴走[BOSS]"] = new Enemy({
        name: "Heart Spirit: Rampage [BOSS]", 
        description: "A Nimbus Rank powerhouse shortlisted by Zuo'a as a [Vessel].", 
        xp_value: 12586269025, 
        rank: 3798,
        image: "image/boss/B3708.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [55,58,59],
        spec_value: {55:30e15},
        tags: [],
        stats: {health: 51000e8, attack: 180e8, agility: 180e8, attack_speed: 1.5, defense:128e8}, //血量20x
        loot_list: [
        ],
    });
    enemy_templates["左阿(垂死)[BOSS]"] = new Enemy({
        name: "Zuo'a (Dying) [BOSS]", 
        description: "The remaining 0.01% of power of a last remnant soul that has been sealed away. All that scheming and it never foresaw this... Oh, and it only gives Nimbus Rank: Stage 5 XP now. It's too weak.", 
        xp_value: 591286729879, 
        rank: 3799,
        image: "image/boss/B3709.png",
        realm: "<span class=realm_domain><b>Domain Rank: Stage 1 [-18]</b></span>",
        size: "small",
        spec: [34,17],
        tags: [],
        stats: {health: 3300000e8, attack: 365e8, agility: 220e8, attack_speed: 1.5, defense:144.4e8}, //血量500x
        loot_list: [
        ],
    });
    enemy_templates["左阿[BOSS]"] = new Enemy({
        name: "Zuo'a [BOSS]", 
        description: "How are you even reading this? You cheated, didn't you.", 
        xp_value: 591286729879, 
        rank: 3799.9,
        image: "image/boss/B3709.png",
        realm: "<span class=realm_domain><b>Domain Rank: Stage 1 [-2]</b></span>",
        size: "small",
        spec: [34,17],
        tags: [],
        stats: {health: 3326730e12, attack: 367.9565e12, agility: 221.7821e12, attack_speed: 1.5, defense:145.5696e8}, //血量500x
        loot_list: [
        ],
    });
    enemy_templates["纳布[BOSS]"] = new Enemy({
        name: "Nabu [BOSS]", 
        description: "Steamed persimmon, same as always... old man, your time is over!", 
        xp_value: 12586269025, 
        rank: 4194,
        image: "image/boss/B4101.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 1</b></span>",
        size: "small",
        spec: [10],
        tags: [],
        stats: {health: 695000e8, attack: 625e8, agility: 337.5e8, attack_speed: 1.5, defense:220e8}, //属性5x(天空9)，血量额外50x
        loot_list: [{item_name:"伊芙",chance:1.00,ignore_luck:true}],
    });
    
    enemy_templates["百方[复仇 ver.][BOSS]"] = new Enemy({
        name: "Baifang [Revenge ver.][BOSS]", 
        description: "Attack and attack speed far too high for Sky Rank, plus guaranteed-hit damage. He must be carrying something good; this one cannot be allowed to live...", 
        xp_value: 4807526976, 
        rank: 4195,
        image: "image/boss/B4102.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle +++</b></span>",
        size: "small",
        spec: [34,43],
        spec_value:{43:1000e8},
        tags: [],
        stats: {health: 777000e8, attack:512e8, agility: 300e8, attack_speed: 2.4, defense: 70e8}, 
        loot_list: [{item_name:"C1镭射枪·残",chance:1.00,quality:200,ignore_luck:true}],
    });//属性10000x 血量100x
    //B4102
    enemy_templates["薛奇[BOSS]"] = new Enemy({
        name: "Xue Qi [BOSS]", 
        description: "A hateful guy who tries to block the gate so nobody gets in! He even hides behind a Sky Rank squad...", 
        xp_value: 32951280099, 
        rank: 4196,
        image: "image/boss/B4103.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2</b></span>",
        size: "small",
        spec: [26,51],
        tags: [],
        stats: {health: 841000e8, attack: 780e8, agility: 450e8, attack_speed: 1.2, defense:350e8}, //血量100x
        loot_list: [],
    });
    enemy_templates["燕岗威武小队[BOSS]"] = new Enemy({
        name: "Yangang Mighty Squad [BOSS]", 
        description: "A squad better at drawing fire than at swift attacks. Absurdly high survivability...", 
        xp_value: 29712150730, 
        rank: 4197,
        image: "image/boss/B4104.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10]</b></span>",
        size: "small",
        spec: [5,61],
        tags: [],
        stats: {health: 1300000e8, attack: 570e8, agility: 350e8, attack_speed: 1.0, defense:290e8}, //血量100x
        loot_list: [],
    });
    enemy_templates["燕岗骑砍小队[BOSS]"] = new Enemy({
        name: "Yangang Cavalry Squad [BOSS]", 
        description: "A squad that forces enemies to yield through overwhelming attack speed. Their many attacks are compressed into one more penetrating strike, so the displayed attack speed isn't that fast.", 
        xp_value: 29712150730, 
        rank: 4198,
        image: "image/boss/B4105.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10]</b></span>",
        size: "small",
        spec: [5,61],
        tags: [],
        stats: {health: 720000e8, attack: 700e8, agility: 350e8, attack_speed: 3.6, defense:200e8}, //血量100x
        loot_list: [],
    });
    enemy_templates["燕岗卫戍小队[BOSS]"] = new Enemy({
        name: "Yangang Garrison Squad [BOSS]", 
        description: "A squad focused on defensive formations. Slightly higher defense than Xue Qi, but still fragile.", 
        xp_value: 29712150730, 
        rank: 4199,
        image: "image/boss/B4106.png",
        realm: "<span class=realm_sky><b>Sky Rank: Pinnacle [x10]</b></span>",
        size: "small",
        spec: [61],
        tags: [],
        stats: {health: 169000e8, attack: 720e8, agility: 350e8, attack_speed: 1.8, defense:360e8}, //血量100x
        loot_list: [],
    });
    enemy_templates["燕岗城警戒哨[BOSS]"] = new Enemy({
        name: "Yangang City Sentry Post [BOSS]", 
        description: "One call and a hundred answer, making each round's damage more and more absurd. By the way, Neko is a bit of a troublemaker and provoked 3 at once~", 
        xp_value: 53316291173, 
        rank: 4299,
        image: "image/boss/B4201.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 2 +</b></span>",
        size: "small",
        spec: [12],
        tags: [],
        stats: {health: 176000e8, attack: 1360e8, agility: 720e8, attack_speed: 1.8, defense:680e8}, //血量20x[时封，不开太高了]
        loot_list: [],
    });
    enemy_templates["枫杏红[BOSS]"] = new Enemy({
        name: "Feng Xinghong [BOSS]", 
        description: "Once escaped the Blood Demon Sea only because Nayaka ancestor Naying burned his life for him. He never forgot such a debt; after a sparring match he'll reveal how to make the Intermediate Evolution Crystal!", 
        xp_value: 225851433717, 
        rank: 4398,
        image: "image/boss/B4301.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        size: "small",
        spec: [9,16],
        tags: [],
        stats: {health: 4046000e8, attack: 8888e8, agility: 2400e8, attack_speed: 1.6, defense:1555e8}, //20x！
        loot_list: [],
    });
    enemy_templates["变异尸狗王[BOSS]"] = new Enemy({
        name: "Mutant Corpse Dog King [BOSS]", 
        description: "Once an ordinary dead dog, corrupted by the ancient tomb's aura into an undead. Its abilities are as in life, extremely agile, but being undead, its vitality is a notch lower.", 
        xp_value: 139583862445, 
        rank: 4399,
        image: "image/boss/B4302.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4 -</b></span>",
        size: "small",
        spec: [65,20],//特殊属性:血遁
        tags: [],
        stats: {health: 196000e8, attack: 3300e8, agility: 972e8, attack_speed: 2.0, defense:800e8}, //原创属性/设定上利用反戈击败
        loot_list: [{item_name:"中等进化结晶",chance:1.00,ignore_luck:true}],
    });
    
    enemy_templates["飞飞茸茸[BOSS]"] = new Enemy({
        name: "Flyfly Fluffy [BOSS]", 
        description: "A poor Fluffy grabbed by the Red Fiend to make up the numbers. Infused with a bit of life essence, so it lasts a little longer in battle — or rather, tanks more damage.", 
        xp_value: 139583862445, 
        rank: 4497,
        image: "image/boss/B4401.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 3 +</b></span>",
        size: "small",
        tags: [],
        spec: [66],
        stats: {health: 1000e12, attack: 4300e8, agility:2900e8, attack_speed: 1.8, defense:2100e8}, //血量20x
        loot_list: [
        ],
    });
    enemy_templates["红邪鬼[BOSS]"] = new Enemy({
        name: "Red Fiend [BOSS]", 
        description: "A fallen [Fluttering Butterfly Fairy]. Weakened after infusing the Flyfly Fluffy with life essence — not that it thinks that matters.", 
        xp_value: 225851433717, 
        rank: 4498,
        image: "image/boss/B4402.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        size: "small",
        tags: [],
        spec: [66],
        stats: {health: 2628e12, attack: 6570e8, agility:4900e8, attack_speed: 3.6, defense:2600e8}, //血量200x
        loot_list: [
        ],
    });
    enemy_templates["心火红茸茸[BOSS]"] = new Enemy({
        name: "Heart-Fire Red Fluffy [BOSS]", 
        description: "Close call, this zone almost had no boss. Had to grab a mob from the next zone... you've been buffed! Get in there!", 
        xp_value: 225851433717, 
        rank: 4499,
        image: "image/boss/B4403.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 4</b></span>",
        size: "small",
        tags: [],
        spec: [13,27],
        stats: {health: 2160e12, attack: 9000e8, agility:5400e8, attack_speed: 1.8, defense:5400e8}, //血量200x
        loot_list: [
        ],
    });
    enemy_templates["昊荒[BOSS]"] = new Enemy({
        name: "Haohuang [BOSS]", 
        description: "In his years at Shenghuan City he tempered a will of iron. Faced with the money that once left him utterly helpless, he only goes a little easy. It's not as if letting Neko through would bankrupt him.", 
        xp_value: 956722026041, 
        rank: 4598,
        image: "image/boss/B4501.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5</b></span>",
        spec: [20,51,70],
        spec_value:{70:100000e15},
        stats: {health: 7396e12, attack: 3.481e12, agility:9900e8, attack_speed: 2.0, defense:2890e8}, //血量200x
        loot_list: [
        ],
    });
    enemy_templates["大青王尤斯纳[BOSS]"] = new Enemy({
        name: "Great Blue King Yusna [BOSS]", 
        description: "Note that the power of the [God-Emperor of Gambling] won't instantly refill your HP. Think about which healing methods scale proportionally~", 
        xp_value: 27777890035288, //C7+ = C8--
        rank: 4599,
        image: "image/boss/B4502.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 8 --</b></span>",
        spec: [23,62,71],
        stats: {health: 132000e12, attack: 56e12, agility:16e12, attack_speed: 1.2, defense:14e12}, //血量200x
        loot_list: [//3300e12*20
        ],
    });
    
    enemy_templates["永夜之锋C5[BOSS]"] = new Enemy({
        name: "Evernight Edge C5 [BOSS]", 
        description: "The Mithril-Rank Mage is stronger than it, after all... so the main-path boss and the detour boss swapped places!", 
        xp_value: 2504730781961, //
        rank: 4698,
        image: "image/boss/B4601.png",
        realm: "<span class=realm_cloudy><b>Nimbus Rank: Stage 5 ++</b></span>",
        spec: [15],
        stats: {health: 3850e12, attack: 33.33e12, agility:1.2e12, attack_speed: 1.4, defense:1}, //血量200x
        loot_list: [//3300e12*20
        ],
    });
/*

B8 11'3490'3170           /18'3631'1903           exp
B9 29'7121'5073           /48'0752'6976           exp
C1 125'8626'9025          /203'6501'1074          exp
C2 329'5128'0099          /533'1629'1173          exp
 
C3 862'6757'1272          /1395'8386'2445         exp
*/







    enemy_templates["Village guard (heavy)"] = new Enemy({
        name: "Village guard (heavy)", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 4,
        tags: ["living", "human"],
        size: "medium",
        stats: {health: 300, attack: 50, agility: 20, dexterity: 80, intuition: 20, attack_speed: 0.2, defense: 30},
    });
    enemy_templates["Village guard (quick)"] = new Enemy({
        name: "Village guard (quick)", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 4,
        tags: ["living", "human"],
        size: "medium",
        stats: {health: 300, attack: 20, agility: 20, dexterity: 50, intuition: 20, attack_speed: 2, defense: 10},
    });
    enemy_templates["Suspicious wall"] = new Enemy({
        name: "Suspicious wall", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 1,
        tags: ["unanimate"],
        size: "large",
        stats: {health: 10000, attack: 0, agility: 0, dexterity: 0, intuition: 0, attack_speed: 0.000001, defense: 100},
    });

    enemy_templates["Suspicious man"] = new Enemy({
        name: "Suspicious man", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 5,
        tags: ["living", "human"],
        size: "medium",
        stats: {health: 400, attack: 60, agility: 60, dexterity: 60,intuition: 60, attack_speed: 2, defense: 30},
    });
})()

Object.keys(enemy_templates).forEach((enemy_key) => {
    if(!enemy_templates[enemy_key].id || enemy_templates[enemy_key].id === enemy_templates[enemy_key].name) {
        enemy_templates[enemy_key].id = enemy_key; // upstream key; used for bestiary/killcount so saves stay in upstream format
    }
});

export {Enemy, enemy_templates, enemy_killcount};