-- Remove EventMedia table and add event_banner column to Event
-- Also add new fields: event_start_time, event_end_time, pets_allowed, special_arrangements, max_participants, price

-- Drop EventMedia table
DROP TABLE IF EXISTS `EventMedia`;

-- Add new columns to Event table (event_banner as nullable first, then set default and make NOT NULL)
ALTER TABLE `Event` 
  ADD COLUMN `event_banner` VARCHAR(2048) NULL,
  ADD COLUMN `pets_allowed` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `special_arrangements` VARCHAR(500) NULL,
  ADD COLUMN `max_participants` INT NULL,
  ADD COLUMN `price` DECIMAL(10, 2) NULL;

-- Set default banner path for existing records
UPDATE `Event` 
SET `event_banner` = 'event-banner/default-banner.jpg'
WHERE `event_banner` IS NULL;

-- Now make event_banner NOT NULL
ALTER TABLE `Event` 
  MODIFY COLUMN `event_banner` VARCHAR(2048) NOT NULL;

-- Rename event_time to event_start_time and add event_end_time
-- First add the new column as nullable
ALTER TABLE `Event` 
  ADD COLUMN `event_end_time` TIME(0) NULL AFTER `event_time`;

-- Set default event_end_time to 1 hour after event_start_time for existing records
UPDATE `Event` 
SET `event_end_time` = ADDTIME(`event_time`, '01:00:00')
WHERE `event_end_time` IS NULL;

-- Now make it NOT NULL and rename event_time
ALTER TABLE `Event` 
  MODIFY COLUMN `event_end_time` TIME(0) NOT NULL,
  CHANGE COLUMN `event_time` `event_start_time` TIME(0) NOT NULL;

