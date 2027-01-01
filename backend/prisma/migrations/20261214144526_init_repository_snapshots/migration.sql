-- CreateTable
CREATE TABLE "RepositorySnapshot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "owner" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "stars" INTEGER NOT NULL,
    "forks" INTEGER NOT NULL,
    "contributors" INTEGER NOT NULL,
    "openIssues" INTEGER NOT NULL,
    "capturedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "RepositorySnapshot_fullName_capturedAt_idx" ON "RepositorySnapshot"("fullName", "capturedAt");
