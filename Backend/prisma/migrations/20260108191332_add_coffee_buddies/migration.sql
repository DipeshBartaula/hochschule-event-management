-- AlterTable
ALTER TABLE `Event` ADD COLUMN `location_details` VARCHAR(255) NULL;

-- AlterTable
ALTER TABLE `User` MODIFY `verified_status` BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE `Tag` (
    `tag_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `Tag_name_key`(`name`),
    INDEX `Tag_name_idx`(`name`),
    PRIMARY KEY (`tag_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserTag` (
    `user_id` INTEGER NOT NULL,
    `tag_id` INTEGER NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `UserTag_tag_id_idx`(`tag_id`),
    PRIMARY KEY (`user_id`, `tag_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CoffeeBuddyProfile` (
    `profile_id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `bio` TEXT NULL,
    `location_preference` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL,

    UNIQUE INDEX `CoffeeBuddyProfile_user_id_key`(`user_id`),
    INDEX `CoffeeBuddyProfile_user_id_idx`(`user_id`),
    INDEX `CoffeeBuddyProfile_is_active_idx`(`is_active`),
    PRIMARY KEY (`profile_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CoffeeBuddyRequest` (
    `request_id` INTEGER NOT NULL AUTO_INCREMENT,
    `sender_id` INTEGER NOT NULL,
    `receiver_id` INTEGER NOT NULL,
    `status` ENUM('Pending', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Pending',
    `message` TEXT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `responded_at` TIMESTAMP(0) NULL,

    INDEX `CoffeeBuddyRequest_sender_id_idx`(`sender_id`),
    INDEX `CoffeeBuddyRequest_receiver_id_idx`(`receiver_id`),
    INDEX `CoffeeBuddyRequest_status_idx`(`status`),
    UNIQUE INDEX `CoffeeBuddyRequest_sender_id_receiver_id_key`(`sender_id`, `receiver_id`),
    PRIMARY KEY (`request_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `UserTag` ADD CONSTRAINT `UserTag_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserTag` ADD CONSTRAINT `UserTag_tag_id_fkey` FOREIGN KEY (`tag_id`) REFERENCES `Tag`(`tag_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CoffeeBuddyProfile` ADD CONSTRAINT `CoffeeBuddyProfile_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CoffeeBuddyRequest` ADD CONSTRAINT `CoffeeBuddyRequest_sender_id_fkey` FOREIGN KEY (`sender_id`) REFERENCES `CoffeeBuddyProfile`(`profile_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CoffeeBuddyRequest` ADD CONSTRAINT `CoffeeBuddyRequest_receiver_id_fkey` FOREIGN KEY (`receiver_id`) REFERENCES `CoffeeBuddyProfile`(`profile_id`) ON DELETE CASCADE ON UPDATE CASCADE;
