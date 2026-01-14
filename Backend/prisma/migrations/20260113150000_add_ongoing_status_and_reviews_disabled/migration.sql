-- AlterTable
ALTER TABLE `Event` ADD COLUMN `reviews_disabled_at` TIMESTAMP(0) NULL;

-- AlterEnum
ALTER TABLE `Event` MODIFY COLUMN `status` ENUM('Pending', 'Approved', 'Disapproved', 'Ongoing', 'Ended', 'Cancelled') NOT NULL DEFAULT 'Pending';
