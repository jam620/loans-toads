-- DropForeignKey
ALTER TABLE "Loan" DROP CONSTRAINT "Loan_checkoutById_fkey";

-- AlterTable
ALTER TABLE "Loan" ADD COLUMN     "selfService" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "checkoutById" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Loan" ADD CONSTRAINT "Loan_checkoutById_fkey" FOREIGN KEY ("checkoutById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
