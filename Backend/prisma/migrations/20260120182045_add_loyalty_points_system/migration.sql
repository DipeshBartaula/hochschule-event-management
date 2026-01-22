-- AlterTable
ALTER TABLE `event` ADD COLUMN `is_sponsored` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE `LoyaltyAccount` (
    `loyalty_id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `total_points` INTEGER NOT NULL DEFAULT 0,
    `lifetime_points` INTEGER NOT NULL DEFAULT 0,
    `tier` ENUM('Bronze', 'Silver', 'Gold', 'Platinum') NOT NULL DEFAULT 'Bronze',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL,

    UNIQUE INDEX `LoyaltyAccount_user_id_key`(`user_id`),
    INDEX `LoyaltyAccount_user_id_idx`(`user_id`),
    INDEX `LoyaltyAccount_tier_idx`(`tier`),
    PRIMARY KEY (`loyalty_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LoyaltyTransaction` (
    `transaction_id` INTEGER NOT NULL AUTO_INCREMENT,
    `loyalty_id` INTEGER NOT NULL,
    `points` INTEGER NOT NULL,
    `type` ENUM('WelcomeBonus', 'Attendance', 'SponsoredAttendance', 'Review', 'Redemption', 'TierBonus') NOT NULL,
    `description` VARCHAR(255) NOT NULL,
    `reference_id` INTEGER NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `LoyaltyTransaction_loyalty_id_idx`(`loyalty_id`),
    INDEX `LoyaltyTransaction_type_idx`(`type`),
    INDEX `LoyaltyTransaction_created_at_idx`(`created_at`),
    PRIMARY KEY (`transaction_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `LoyaltyAccount` ADD CONSTRAINT `LoyaltyAccount_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LoyaltyTransaction` ADD CONSTRAINT `LoyaltyTransaction_loyalty_id_fkey` FOREIGN KEY (`loyalty_id`) REFERENCES `LoyaltyAccount`(`loyalty_id`) ON DELETE CASCADE ON UPDATE CASCADE;
