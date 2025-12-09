-- Add optional disapproval reason text for admin workflow
ALTER TABLE `Event`
ADD COLUMN `disapproval_reason` LONGTEXT NULL;

