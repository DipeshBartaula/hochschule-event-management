-- AlterTable
ALTER TABLE `Category` ADD COLUMN `default` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `Event` ADD COLUMN `owner_change_fields` JSON NULL;
