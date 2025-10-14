-- CreateEnum
CREATE TYPE "PaymentType" AS ENUM ('CASH', 'CARD', 'DIGITAL_WALLET');

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "paymentType" "PaymentType" NOT NULL DEFAULT 'CASH',
ALTER COLUMN "taxRate" SET DEFAULT 0.11;
