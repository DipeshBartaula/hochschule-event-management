-- DropForeignKey
ALTER TABLE `EventParticipant` DROP FOREIGN KEY `EventParticipant_eventid_fkey`;

-- DropForeignKey
ALTER TABLE `EventParticipant` DROP FOREIGN KEY `EventParticipant_userid_fkey`;

-- DropIndex
DROP INDEX `EventParticipant_eventid_email_key` ON `EventParticipant`;

-- DropIndex
DROP INDEX `EventParticipant_userid_eventid_key` ON `EventParticipant`;

-- AddForeignKey
ALTER TABLE `EventParticipant` ADD CONSTRAINT `EventParticipant_userid_fkey` FOREIGN KEY (`userid`) REFERENCES `User`(`userid`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventParticipant` ADD CONSTRAINT `EventParticipant_eventid_fkey` FOREIGN KEY (`eventid`) REFERENCES `Event`(`eventid`) ON DELETE RESTRICT ON UPDATE CASCADE;
