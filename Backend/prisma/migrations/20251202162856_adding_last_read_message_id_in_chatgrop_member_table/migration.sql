/*
  Warnings:

  - You are about to drop the column `is_read` on the `ChatMessage` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `ChatGroupMember` ADD COLUMN `last_read_message_id` BIGINT NULL;

-- AlterTable
ALTER TABLE `ChatMessage` DROP COLUMN `is_read`;

-- CreateIndex
CREATE INDEX `ChatGroupMember_chat_group_id_last_read_message_id_idx` ON `ChatGroupMember`(`chat_group_id`, `last_read_message_id`);
