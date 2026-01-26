/*
  Warnings:

  - You are about to drop the `event` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `ChatGroup` DROP FOREIGN KEY `ChatGroup_event_id_fkey`;

-- DropForeignKey
ALTER TABLE `EventActivity` DROP FOREIGN KEY `EventActivity_event_id_fkey`;

-- DropForeignKey
ALTER TABLE `EventSummary` DROP FOREIGN KEY `EventSummary_event_id_fkey`;

-- DropForeignKey
ALTER TABLE `Participation` DROP FOREIGN KEY `Participation_event_id_fkey`;

-- DropForeignKey
ALTER TABLE `Review` DROP FOREIGN KEY `Review_event_id_fkey`;
-- DropForeignKey
ALTER TABLE `event` DROP FOREIGN KEY `Event_category_id_fkey`;

-- DropForeignKey
ALTER TABLE `event` DROP FOREIGN KEY `Event_owner_id_fkey`;

-- DropTable
DROP TABLE `event`;

-- CreateTable
CREATE TABLE `Event` (
    `description` TEXT NOT NULL,
    `category_id` INTEGER NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `event_date` DATE NOT NULL,
    `event_id` INTEGER NOT NULL AUTO_INCREMENT,
    `event_start_time` TIME(0) NOT NULL,
    `event_end_time` TIME(0) NOT NULL,
    `latitude` DOUBLE NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `location` VARCHAR(255) NOT NULL,
    `location_details` VARCHAR(255) NULL,
    `event_type` VARCHAR(191) NOT NULL,
    `owner_id` INTEGER NOT NULL,
    `status` ENUM('Pending', 'Approved', 'Disapproved', 'Ongoing', 'Ended', 'Cancelled') NOT NULL DEFAULT 'Pending',
    `disapproval_reason` TEXT NULL,
    `owner_change_fields` JSON NULL,
    `title` VARCHAR(255) NOT NULL,
    `event_banner` VARCHAR(2048) NOT NULL,
    `pets_allowed` BOOLEAN NOT NULL DEFAULT false,
    `special_arrangements` VARCHAR(500) NULL,
    `max_participants` INTEGER NULL,
    `price` DECIMAL(10, 2) NULL,
    `reviews_disabled_at` TIMESTAMP(0) NULL,
    `is_sponsored` BOOLEAN NOT NULL DEFAULT false,
    `sponsorship_reason` TEXT NULL,
    `sponsorship_status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'NONE') NOT NULL DEFAULT 'NONE',

    INDEX `fk_Event_Category_idx`(`category_id`),
    INDEX `fk_Event_User_idx`(`owner_id`),
    INDEX `idx_event_date`(`event_date`),
    INDEX `idx_status`(`status`),
    PRIMARY KEY (`event_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ChatGroup` ADD CONSTRAINT `ChatGroup_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Event` ADD CONSTRAINT `Event_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `Category`(`category_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Event` ADD CONSTRAINT `Event_owner_id_fkey` FOREIGN KEY (`owner_id`) REFERENCES `User`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventActivity` ADD CONSTRAINT `EventActivity_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventSummary` ADD CONSTRAINT `EventSummary_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Participation` ADD CONSTRAINT `Participation_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;
