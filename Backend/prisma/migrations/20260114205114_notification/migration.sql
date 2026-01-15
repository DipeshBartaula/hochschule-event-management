-- CreateTable
CREATE TABLE `CoffeeBuddyMatch` (
    `match_id` INTEGER NOT NULL AUTO_INCREMENT,
    `profile_id` INTEGER NOT NULL,
    `matched_profile_id` INTEGER NOT NULL,
    `match_score` INTEGER NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `notified_at` TIMESTAMP(0) NULL,

    INDEX `CoffeeBuddyMatch_profile_id_idx`(`profile_id`),
    INDEX `CoffeeBuddyMatch_matched_profile_id_idx`(`matched_profile_id`),
    UNIQUE INDEX `CoffeeBuddyMatch_profile_id_matched_profile_id_key`(`profile_id`, `matched_profile_id`),
    PRIMARY KEY (`match_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CoffeeBuddyMatch` ADD CONSTRAINT `CoffeeBuddyMatch_profile_id_fkey` FOREIGN KEY (`profile_id`) REFERENCES `CoffeeBuddyProfile`(`profile_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CoffeeBuddyMatch` ADD CONSTRAINT `CoffeeBuddyMatch_matched_profile_id_fkey` FOREIGN KEY (`matched_profile_id`) REFERENCES `CoffeeBuddyProfile`(`profile_id`) ON DELETE CASCADE ON UPDATE CASCADE;
