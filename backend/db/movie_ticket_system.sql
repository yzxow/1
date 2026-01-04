/*
 Navicat Premium Data Transfer

 Source Server         : mysql823
 Source Server Type    : MySQL
 Source Server Version : 80022
 Source Host           : localhost:3406
 Source Schema         : movie_ticket_system

 Target Server Type    : MySQL
 Target Server Version : 80022
 File Encoding         : 65001

 Date: 05/11/2025 16:40:50
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for admins
-- ----------------------------
DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `nickname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `created_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `updated_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of admins
-- ----------------------------
INSERT INTO `admins` VALUES (1, 'admin', '$2a$10$H5uUuQHmKpZ7JcT0O3YF8e3BvGjTqE0YQZ6X7Y8W9E7R6T5U4I3O2', '超级管理员', '2025-10-30 09:12:45', '2025-10-30 09:12:45');

-- ----------------------------
-- Table structure for halls
-- ----------------------------
DROP TABLE IF EXISTS `halls`;
CREATE TABLE `halls`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `capacity` int(0) NOT NULL,
  `seat_map` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `created_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `updated_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of halls
-- ----------------------------
INSERT INTO `halls` VALUES (1, '1号厅', 100, '{\"rows\":10,\"cols\":10}', '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `halls` VALUES (2, '2号厅', 150, '{\"rows\":12,\"cols\":12}', '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `halls` VALUES (3, 'VIP厅', 50, '{\"rows\":5,\"cols\":10}', '2025-10-30 09:12:45', '2025-10-30 09:12:45');

-- ----------------------------
-- Table structure for movies
-- ----------------------------
DROP TABLE IF EXISTS `movies`;
CREATE TABLE `movies`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `director` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `actors` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `poster` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `trailer` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `duration` int(0) NULL DEFAULT NULL,
  `release_date` date NULL DEFAULT NULL,
  `rating` decimal(2, 1) NULL DEFAULT 0.0,
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `status` enum('coming','now_playing','ended') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'coming',
  `created_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `updated_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of movies
-- ----------------------------
INSERT INTO `movies` VALUES (1, '流浪地球2', '郭帆', '吴京,刘德华,李雪健,沙溢', '太阳即将毁灭，人类在地球表面建造出巨大的推进器，寻找新家园。然而宇宙之路危机四伏，为了拯救地球，流浪地球时代的年轻人再次挺身而出，展开争分夺秒的生死之战。', 'https://m.ykimg.com/05260000643A097413EB660AF06BEEC3', '', 173, '2023-01-22', 8.2, '科幻,冒险,灾难', 'now_playing', '2025-10-30 09:12:45', '2025-11-05 15:04:59');
INSERT INTO `movies` VALUES (2, '满江红', '张艺谋', '沈腾,易烊千玺,张译,雷佳音', '南宋绍兴年间，岳飞死后四年，秦桧率兵与金国会谈。会谈前夜，金国使者死在宰相驻地，所携密信也不翼而飞。小兵张大（沈腾 饰）与亲兵营副统领孙均（易烊千玺 饰）机缘巧合被裹挟进这巨大阴谋之中，宰相秦桧（雷佳音 饰）命两人限一个时辰之内找到凶手。伴随危机四伏的深入调查，宰相府总管何立（张译 饰）、副总管武义淳（岳云鹏 饰）、舞姬瑶琴（王佳怡 饰）等人卷入局中，案件的背后似乎隐藏着一场更大的阴谋。', 'https://m.ykimg.com/0526000063C66BAE1427220ABB7E3694', '', 159, '2023-01-22', 7.5, '剧情,喜剧,悬疑,古装', 'now_playing', '2025-10-30 09:12:45', '2025-11-05 15:05:00');
INSERT INTO `movies` VALUES (3, '独行月球', '张吃鱼', '沈腾,马丽,常远,李诚儒', '人类为抵御小行星的撞击，拯救地球，在月球部署了月盾计划。陨石提前来袭，全员紧急撤离时，维修工独孤月（沈腾 饰）被意外留在了月球。好在月球基地里物资充足，生活条件舒适，独孤月误以为自己是宇宙最后的人类，开始了他在月球上的孤独生活。', 'https://pic5.iqiyipic.com/image/20240911/02/37/v_157728242_m_601_m12_260_360.avif', '', 122, '2022-07-29', 6.8, '喜剧,科幻', 'now_playing', '2025-10-30 09:12:45', '2025-11-05 14:57:32');
INSERT INTO `movies` VALUES (4, '奥本海默', '克里斯托弗·诺兰', '基里安·墨菲,艾米丽·布朗特,马特·达蒙', '影片聚焦\"原子弹之父\"罗伯特·奥本海默的一生，讲述他领导研制原子弹的过程，以及他后来面对的政治迫害。', 'https://pic9.iqiyipic.com/image/20231227/65/cf/v_172543073_m_601_m4_318_424.avif', '', 180, '2023-08-30', 0.0, '剧情,传记,历史', 'coming', '2025-10-30 09:12:45', '2025-11-05 14:59:48');
INSERT INTO `movies` VALUES (5, '碟中谍7', '克里斯托弗·麦奎里', '汤姆·克鲁斯,海莉·阿特维尔,文·瑞姆斯', '特工伊森·亨特（汤姆·克鲁斯 饰）和他的IMF团队将面临迄今为止最危险的任务：追踪一种会威胁全人类的新型武器，并阻止它落入坏人手中。', 'https://pic3.iqiyipic.com/image/20250926/9f/cd/v_173206911_m_601_m9_260_360.jpg', '', 163, '2023-07-14', 0.0, '动作,冒险,惊悚', 'coming', '2025-10-30 09:12:45', '2025-11-05 14:59:51');
INSERT INTO `movies` VALUES (9, '志愿军：雄兵出击', '陈凯歌', '唐国强,王砚辉,刘劲,辛柏青', '为纪念抗美援朝战争胜利70周年，影片以志愿军群像为主线，全景式呈现了新中国成立一周年之际，在各个战线上保卫祖国的英雄儿女，讲述抗美援朝战争三年的恢宏史诗。', 'http://m.ykimg.com/0526000065659DD41427221B7283A9B1', '', 140, '2023-09-28', 0.0, '剧情,历史,战争', 'coming', '2025-10-30 09:12:45', '2025-11-05 16:05:54');
INSERT INTO `movies` VALUES (10, '巨齿鲨2：深渊', '本·维特利', '杰森·斯坦森,吴京,蔡书雅', '乔纳斯·泰勒（杰森·斯坦森 饰）与科学家张九溟（吴京 饰）双雄联手，进入海底7000米深渊执行探索任务。他们意外遭遇史前巨兽巨齿鲨群的攻击，还将对战凶猛危险的远古怪兽群。在惊心动魄的深渊冒险中，巨齿鲨再度现身，展开更加骇人的攻击……', 'http://m.ykimg.com/05260000650BF2D413EB66D018296D07', '', 119, '2023-08-04', 0.0, '动作,科幻,惊悚', 'coming', '2025-10-30 09:12:45', '2025-11-05 16:05:56');
INSERT INTO `movies` VALUES (11, '热烈', '大鹏', '黄渤,王一博,刘敏涛,岳云鹏', '街舞老炮儿丁雷（黄渤 饰），偶遇卖艺少年陈烁（王一博 饰），丁雷忽悠陈烁加入自己经营的舞团。舞团内高手如云，性格各异，与陈烁碰撞出不同的火花，笑料不断。陈烁热烈追梦，期待着上场的机会，却发现丁雷邀请他其实另有目的，而丁雷和陈烁，也都将面对接二连三的沉重打击……', 'http://m.ykimg.com/05260000689DB2F013EFA3133BF7CDFC', '', 124, '2023-07-28', 0.0, '剧情,喜剧', 'coming', '2025-10-30 09:12:45', '2025-11-05 16:06:01');

-- ----------------------------
-- Table structure for orders
-- ----------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `order_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `user_id` int(0) NOT NULL,
  `screening_id` int(0) NOT NULL,
  `total_amount` decimal(10, 2) NOT NULL,
  `status` enum('pending','paid','cancelled','completed','refunded') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'pending',
  `ticket_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `contact_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `created_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `updated_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
  `seat_number` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `paid_at` timestamp(0) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `order_no`(`order_no`) USING BTREE,
  UNIQUE INDEX `ticket_code`(`ticket_code`) USING BTREE,
  INDEX `user_id`(`user_id`) USING BTREE,
  INDEX `screening_id`(`screening_id`) USING BTREE,
  INDEX `idx_orders_paid_at`(`paid_at`) USING BTREE,
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`screening_id`) REFERENCES `screenings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of orders
-- ----------------------------
INSERT INTO `orders` VALUES (9, 'ORD1762320979778931', 1, 7, 32.00, 'paid', '208763', '13222222222', '123', '2025-11-05 13:36:19', '2025-11-05 13:39:27', '5-10', '2025-11-05 13:39:27');
INSERT INTO `orders` VALUES (10, 'ORD1762321194450887', 1, 1, 68.00, 'paid', '0B4109', '13222222222', '132', '2025-11-05 13:39:54', '2025-11-05 13:39:55', '10-10', '2025-11-05 13:39:55');
INSERT INTO `orders` VALUES (11, 'ORD1762324331474823', 2, 2, 180.00, 'paid', 'F45FD6', '15963578964', '沈心忱', '2025-11-05 14:32:11', '2025-11-05 14:32:13', '8-7,8-8,8-9', '2025-11-05 14:32:13');
INSERT INTO `orders` VALUES (12, 'ORD1762328040994997', 2, 9, 144.00, 'pending', '638EC1', '13889965746', '张三', '2025-11-05 15:34:00', '2025-11-05 15:34:00', '3-7,3-8', NULL);
INSERT INTO `orders` VALUES (13, 'ORD1762331923901001', 3, 9, 216.00, 'paid', 'F13A4B', '15995170363', '沈心忱', '2025-11-05 16:38:43', '2025-11-05 16:38:45', '3-4,3-5,3-6', '2025-11-05 16:38:45');
INSERT INTO `orders` VALUES (14, 'ORD1762331936935199', 3, 4, 92.00, 'pending', '0A267A', '15995170363', '沈心忱', '2025-11-05 16:38:56', '2025-11-05 16:38:56', '4-6,4-7', NULL);

-- ----------------------------
-- Table structure for screenings
-- ----------------------------
DROP TABLE IF EXISTS `screenings`;
CREATE TABLE `screenings`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `movie_id` int(0) NOT NULL,
  `hall_id` int(0) NOT NULL,
  `start_time` datetime(0) NOT NULL,
  `end_time` datetime(0) NOT NULL,
  `price` decimal(10, 2) NOT NULL,
  `remaining_seats` int(0) NOT NULL,
  `created_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `updated_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `movie_id`(`movie_id`) USING BTREE,
  INDEX `hall_id`(`hall_id`) USING BTREE,
  CONSTRAINT `screenings_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `screenings_ibfk_2` FOREIGN KEY (`hall_id`) REFERENCES `halls` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of screenings
-- ----------------------------
INSERT INTO `screenings` VALUES (1, 3, 1, '2025-11-01 04:12:45', '2025-11-01 09:14:45', 68.00, 100, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (2, 2, 1, '2025-10-30 09:12:45', '2025-11-02 01:51:45', 60.00, 100, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (3, 1, 1, '2025-11-02 04:12:45', '2025-11-01 21:05:45', 45.00, 100, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (4, 3, 2, '2025-10-31 12:12:45', '2025-10-31 20:14:45', 46.00, 150, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (5, 2, 2, '2025-10-31 14:12:45', '2025-11-01 05:51:45', 99.00, 150, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (6, 1, 2, '2025-11-01 12:12:45', '2025-11-01 01:05:45', 72.00, 150, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (7, 3, 3, '2025-11-01 01:12:45', '2025-11-01 02:14:45', 32.00, 50, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (8, 2, 3, '2025-10-31 20:12:45', '2025-10-31 15:51:45', 77.00, 50, '2025-10-30 09:12:45', '2025-10-30 09:12:45');
INSERT INTO `screenings` VALUES (9, 1, 3, '2025-10-30 23:12:45', '2025-11-01 07:05:45', 72.00, 50, '2025-10-30 09:12:45', '2025-10-30 09:12:45');

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `nickname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `status` enum('active','inactive') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT 'active',
  `created_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `updated_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
  `openid` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username`) USING BTREE,
  UNIQUE INDEX `openid`(`openid`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'wx_T5khrqQw', '$2a$10$L5uc/.H3z0vt0Pgx.qgMeeQVTVfePTAwTNJhUmoGAMC2/F1M8dDA6', '微信用户_T5khrqQw', NULL, '', 'active', '2025-11-05 09:04:34', '2025-11-05 09:04:34', 'okEd_1_QbuwMjnrf2OAYT5khrqQw');
INSERT INTO `users` VALUES (2, 'wx_RqV5JG7k', '$2a$10$jB9f2I63CyWG7XDjNY7RaOdUjP8cGj/A23QF82mS6splSURL5n0VW', '微信用户_RqV5JG7k', NULL, '', 'active', '2025-11-05 14:24:07', '2025-11-05 14:24:07', 'okEd_1wAw8hGYxZyjtB4RqV5JG7k');
INSERT INTO `users` VALUES (3, 'wx_Ww0C5dg8', '$2a$10$keh53nyKIkH.oY9zddxvzOZ479cU8Udwp/e.LzuPo9ekCcCoFgvfK', '沈心忱', '15995170363', '', 'active', '2025-11-05 16:37:56', '2025-11-05 16:38:17', 'oyAZw10JYs4ijS6H9AUfWw0C5dg8');

SET FOREIGN_KEY_CHECKS = 1;
