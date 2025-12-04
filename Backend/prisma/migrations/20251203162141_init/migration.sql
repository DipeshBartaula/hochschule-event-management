/*
  Warnings:

  - You are about to drop the column `is_read` on the `chatmessage` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `chatgroup` DROP FOREIGN KEY `ChatGroup_event_id_fkey`;

-- AlterTable
ALTER TABLE `chatgroupmember` ADD COLUMN `last_read_message_id` BIGINT NULL;

-- AlterTable
ALTER TABLE `chatmessage` DROP COLUMN `is_read`;

-- CreateIndex
CREATE INDEX `ChatGroupMember_chat_group_id_last_read_message_id_idx` ON `ChatGroupMember`(`chat_group_id`, `last_read_message_id`);

-- AddForeignKey
ALTER TABLE `ChatGroup` ADD CONSTRAINT `ChatGroup_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`event_id`) ON DELETE CASCADE ON UPDATE CASCADE;
