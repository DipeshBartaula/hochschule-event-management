-- Baseline sync migration: Drops old tables and creates complete schema to match schema.prisma
-- This migration ensures teammates with fresh databases get all tables created
-- and cleans up any old table structures

-- Drop old tables (in order to handle foreign key constraints)
-- Drop EventParticipant first (it has foreign keys to old User and Event)
DROP TABLE IF EXISTS `EventParticipant`;

-- Drop old User and Event tables (they will be recreated with new structure)
DROP TABLE IF EXISTS `User`;
DROP TABLE IF EXISTS `Event`;

-- Drop any other old tables that might exist from previous migrations
DROP TABLE IF EXISTS `Category`;
DROP TABLE IF EXISTS `EventActivity`;
DROP TABLE IF EXISTS `EventMedia`;
DROP TABLE IF EXISTS `Participation`;
DROP TABLE IF EXISTS `Review`;
DROP TABLE IF EXISTS `ChatGroup`;
DROP TABLE IF EXISTS `ChatGroupMember`;
DROP TABLE IF EXISTS `ChatMessage`;
DROP TABLE IF EXISTS `Notification`;
DROP TABLE IF EXISTS `EventSummary`;
DROP TABLE IF EXISTS `UserInterest`;

-- Now create all tables with the initial schema

-- CreateTable
CREATE TABLE `User` (
    `user_id` CHAR(36) NOT NULL,
    `full_name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone_number` VARCHAR(20) NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('Participant', 'EventOwner', 'Admin') NOT NULL,
    `verified_status` BOOLEAN NOT NULL DEFAULT false,
    `joined_date` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Category` (
    `category_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,

    UNIQUE INDEX `Category_name_key`(`name`),
    PRIMARY KEY (`category_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Event` (
    `event_id` CHAR(36) NOT NULL,
    `owner_id` CHAR(36) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT NOT NULL,
    `category_id` INTEGER NOT NULL,
    `location` VARCHAR(255) NOT NULL,
    `event_date` DATE NOT NULL,
    `event_time` TIME(0) NOT NULL,
    `status` ENUM('Pending', 'Approved', 'Disapproved', 'Ended', 'Cancelled') NOT NULL DEFAULT 'Pending',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_Event_User_idx`(`owner_id`),
    INDEX `idx_event_date`(`event_date`),
    INDEX `idx_status`(`status`),
    INDEX `fk_Event_Category_idx`(`category_id`),
    PRIMARY KEY (`event_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EventActivity` (
    `activity_id` INTEGER NOT NULL AUTO_INCREMENT,
    `event_id` CHAR(36) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `start_time` TIME(0) NOT NULL,
    `end_time` TIME(0) NOT NULL,
    `description` TEXT NULL,
    `speaker` VARCHAR(255) NULL,

    INDEX `fk_EventActivity_Event_idx`(`event_id`),
    PRIMARY KEY (`activity_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EventMedia` (
    `media_id` INTEGER NOT NULL AUTO_INCREMENT,
    `event_id` CHAR(36) NOT NULL,
    `media_type` ENUM('Image', 'Video', 'Poster', 'Flyer') NOT NULL DEFAULT 'Image',
    `file_path` VARCHAR(2048) NOT NULL,
    `uploaded_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_EventMedia_Event_idx`(`event_id`),
    PRIMARY KEY (`media_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Participation` (
    `participation_id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` CHAR(36) NOT NULL,
    `event_id` CHAR(36) NOT NULL,
    `status` ENUM('Registered', 'Left', 'Attended') NOT NULL DEFAULT 'Registered',
    `leave_reason` TEXT NULL,
    `qr_check_in_token` VARCHAR(255) NULL,
    `timestamp` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `qr_check_in_token_UNIQUE`(`qr_check_in_token`),
    INDEX `fk_Participation_Event_idx`(`event_id`),
    UNIQUE INDEX `uk_user_event`(`user_id`, `event_id`),
    PRIMARY KEY (`participation_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Review` (
    `review_id` INTEGER NOT NULL AUTO_INCREMENT,
    `event_id` CHAR(36) NOT NULL,
    `user_id` CHAR(36) NOT NULL,
    `rating` SMALLINT NOT NULL,
    `comment` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_Review_User_idx`(`user_id`),
    UNIQUE INDEX `uk_event_user_review`(`event_id`, `user_id`),
    PRIMARY KEY (`review_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChatGroup` (
    `chat_group_id` INTEGER NOT NULL AUTO_INCREMENT,
    `event_id` CHAR(36) NULL,
    `type` ENUM('Event', 'Private') NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `event_id_UNIQUE`(`event_id`),
    PRIMARY KEY (`chat_group_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChatGroupMember` (
    `chat_group_id` INTEGER NOT NULL,
    `user_id` CHAR(36) NOT NULL,
    `joined_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_ChatGroupMember_User_idx`(`user_id`),
    PRIMARY KEY (`chat_group_id`, `user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChatMessage` (
    `message_id` BIGINT NOT NULL AUTO_INCREMENT,
    `chat_group_id` INTEGER NOT NULL,
    `sender_id` CHAR(36) NOT NULL,
    `content` TEXT NOT NULL,
    `timestamp` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `is_read` BOOLEAN NOT NULL DEFAULT false,

    INDEX `fk_ChatMessage_ChatGroup_idx`(`chat_group_id`),
    INDEX `fk_ChatMessage_User_idx`(`sender_id`),
    PRIMARY KEY (`message_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notification` (
    `notification_id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` CHAR(36) NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `message` TEXT NOT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_Notification_User_idx`(`user_id`),
    PRIMARY KEY (`notification_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EventSummary` (
    `summary_id` INTEGER NOT NULL AUTO_INCREMENT,
    `event_id` CHAR(36) NOT NULL,
    `total_registered` INTEGER NOT NULL DEFAULT 0,
    `attendees` INTEGER NOT NULL DEFAULT 0,
    `no_shows` INTEGER NOT NULL DEFAULT 0,
    `average_rating` DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
    `generated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `event_id_UNIQUE`(`event_id`),
    PRIMARY KEY (`summary_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserInterest` (
    `user_id` CHAR(36) NOT NULL,
    `category_id` INTEGER NOT NULL,

    INDEX `fk_UserInterest_Category_idx`(`category_id`),
    PRIMARY KEY (`user_id`, `category_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Event` ADD CONSTRAINT `Event_owner_id_fkey` FOREIGN KEY (`owner_id`) REFERENCES `User`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Event` ADD CONSTRAINT `Event_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `Category`(`category_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventActivity` ADD CONSTRAINT `EventActivity_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventMedia` ADD CONSTRAINT `EventMedia_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Participation` ADD CONSTRAINT `Participation_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Participation` ADD CONSTRAINT `Participation_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChatGroup` ADD CONSTRAINT `ChatGroup_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChatGroupMember` ADD CONSTRAINT `ChatGroupMember_chat_group_id_fkey` FOREIGN KEY (`chat_group_id`) REFERENCES `ChatGroup`(`chat_group_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChatGroupMember` ADD CONSTRAINT `ChatGroupMember_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChatMessage` ADD CONSTRAINT `ChatMessage_chat_group_id_fkey` FOREIGN KEY (`chat_group_id`) REFERENCES `ChatGroup`(`chat_group_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChatMessage` ADD CONSTRAINT `ChatMessage_sender_id_fkey` FOREIGN KEY (`sender_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `Notification_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventSummary` ADD CONSTRAINT `EventSummary_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserInterest` ADD CONSTRAINT `UserInterest_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserInterest` ADD CONSTRAINT `UserInterest_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `Category`(`category_id`) ON DELETE CASCADE ON UPDATE CASCADE;