-- CreateTable
CREATE TABLE "PeakFact" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "heightM" INTEGER NOT NULL,
    "worldRank" INTEGER NOT NULL,
    "borders" TEXT NOT NULL,
    "firstAscentDate" TEXT NOT NULL,
    "firstAscentClimbers" TEXT NOT NULL,
    "firstWinterAscentDate" TEXT,
    "firstWinterAscentClimbers" TEXT,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PeakFact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrekImageCredit" (
    "trekId" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "licenseUrl" TEXT,
    "sourceUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrekImageCredit_pkey" PRIMARY KEY ("trekId")
);

-- CreateTable
CREATE TABLE "CityTransferOption" (
    "id" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CityTransferOption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PeakFact_name_key" ON "PeakFact"("name");

-- AddForeignKey
ALTER TABLE "TrekImageCredit" ADD CONSTRAINT "TrekImageCredit_trekId_fkey" FOREIGN KEY ("trekId") REFERENCES "Trek"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Mount Everest',8849,1,'Nepal and China','29 May 1953','Edmund Hillary and Tenzing Norgay','17 February 1980','Krzysztof Wielicki and Leszek Cichy','Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');
INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Kangchenjunga',8586,3,'Nepal and India','25 May 1955','George Band and Joe Brown',NULL,NULL,'Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');
INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Lhotse',8516,4,'Nepal and China','18 May 1956','Fritz Luchsinger and Ernst Reiss',NULL,NULL,'Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');
INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Makalu',8485,5,'Nepal and China','15 May 1955','Jean Couzy and Lionel Terray',NULL,NULL,'Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');
INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Cho Oyu',8188,6,'Nepal and China','19 October 1954','Joseph Joechler, Pasang Dawa Lama and Herbert Tichy',NULL,NULL,'Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');
INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Dhaulagiri',8167,7,'Nepal','13 May 1960','Kurt Diemberger, Peter Diener, Nawang Dorje, Nima Dorje, Ernst Forrer and Albin Schelbert',NULL,NULL,'Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');
INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Manaslu',8163,8,'Nepal','9 May 1956','Toshio Imanishi and Gyalzen Norbu',NULL,NULL,'Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');
INSERT INTO "PeakFact" ("id","name","heightM","worldRank","borders","firstAscentDate","firstAscentClimbers","firstWinterAscentDate","firstWinterAscentClimbers","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Annapurna I',8091,10,'Nepal','3 June 1950','Maurice Herzog and Louis Lachenal',NULL,NULL,'Wikipedia: Eight-thousander','https://en.wikipedia.org/wiki/Eight-thousander','2026-11-22');

INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Poonhillguide','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Annapurna_base_camp_trek.jpg' FROM "Trek" WHERE "slug" = 'annapurna-base-camp';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'AjayKumarShrestha','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Way_to_Thorong_La.JPG' FROM "Trek" WHERE "slug" = 'annapurna-circuit';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Lukas Kolisko','CC BY 2.0','https://creativecommons.org/licenses/by/2.0','https://commons.wikimedia.org/wiki/File:Manaslu_circuit_trek.jpg' FROM "Trek" WHERE "slug" = 'manaslu-circuit';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Pustam.EGR','CC BY 4.0','https://creativecommons.org/licenses/by/4.0','https://commons.wikimedia.org/wiki/File:Langtang_Mountains_and_Trail.jpg' FROM "Trek" WHERE "slug" = 'langtang-valley';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Nrik kiran','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Mardi_Himal_basecamp_panorama.jpg' FROM "Trek" WHERE "slug" = 'mardi-himal';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Solundir','CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0','https://commons.wikimedia.org/wiki/File:Manang_Annapurna3_Gangapurna.jpg' FROM "Trek" WHERE "slug" = 'manang-trek';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Nepal Trek Adventures','CC BY 2.0','https://creativecommons.org/licenses/by/2.0','https://commons.wikimedia.org/wiki/File:View_of_Mount_Everest_from_Syangboche_Village,_during_Everest_Base_Camp_Trek_in_2023.jpg' FROM "Trek" WHERE "slug" = 'everest-base-camp';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Sunuwargr','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Shey-Phoksundo_Lake_in_Dolpa.jpg' FROM "Trek" WHERE "slug" = 'shey-phoksundo-lake';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Megaurab09','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Frozen_Veins_of_the_Himalayas_-_Panchakunda_from_Above.jpg' FROM "Trek" WHERE "slug" = 'annapurna-north-base-camp';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Roman Yahodka','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Tilicho_lake_and_Tilicho_peak.jpg' FROM "Trek" WHERE "slug" = 'tilicho-lake';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Nammy Hang Kirat','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Tsho_Rolpa_and_Pachermo_Peak_of_Gaurishankar_Conservation_Area.jpg' FROM "Trek" WHERE "slug" = 'tsho-rolpa';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Danielvandermaas','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Jannu_west-face.jpg' FROM "Trek" WHERE "slug" = 'kanchenjunga-base-camp';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Axmc','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Gokyo_village_and_Gokyo_Lake.jpg' FROM "Trek" WHERE "slug" = 'gokyo-lakes';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Chandra Chakradhar','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Rara_Lake,_Mugu,_Nepal.jpg' FROM "Trek" WHERE "slug" = 'rara-lake';
INSERT INTO "TrekImageCredit" ("trekId","author","license","licenseUrl","sourceUrl") SELECT "id",'Vaupk12','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0','https://commons.wikimedia.org/wiki/File:Thorong_La_Pass.jpg' FROM "Trek" WHERE "slug" = 'thorong-la-pass';

INSERT INTO "CityTransferOption" ("id","mode","duration","sortOrder","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Tourist bus','6-7 hours officially, often 8-10 hours in practice',0,'In Your Pocket: Getting from Kathmandu to Pokhara','https://www.inyourpocket.com/nepal/pokhara/articles/getting-from-kathmandu-to-pokhara/','2026-11-24');
INSERT INTO "CityTransferOption" ("id","mode","duration","sortOrder","sourceName","sourceUrl","verifiedAt") VALUES (gen_random_uuid()::text,'Flight','25-30 minutes',1,'In Your Pocket: Getting from Kathmandu to Pokhara','https://www.inyourpocket.com/nepal/pokhara/articles/getting-from-kathmandu-to-pokhara/','2026-11-24');
