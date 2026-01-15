-- AlterTable
ALTER TABLE `event` ADD COLUMN `location_details` VARCHAR(255) NULL;

-- AlterTable
ALTER TABLE `user` MODIFY `verified_status` BOOLEAN NOT NULL DEFAULT true;
