/*
  Warnings:

  - A unique constraint covering the columns `[userid,eventid]` on the table `EventParticipant` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[eventid,email]` on the table `EventParticipant` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `eventparticipant` ADD COLUMN `email` VARCHAR(191) NULL,
    ADD COLUMN `firstName` VARCHAR(191) NULL,
    ADD COLUMN `lastName` VARCHAR(191) NULL,
    ADD COLUMN `phoneNumber` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `EventParticipant_userid_eventid_key` ON `EventParticipant`(`userid`, `eventid`);

-- CreateIndex
CREATE UNIQUE INDEX `EventParticipant_eventid_email_key` ON `EventParticipant`(`eventid`, `email`);
