-- AlterTable
ALTER TABLE "admins" ADD COLUMN     "login_version" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "name" TEXT NOT NULL DEFAULT '';
