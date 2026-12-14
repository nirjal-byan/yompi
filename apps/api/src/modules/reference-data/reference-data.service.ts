import { Injectable } from "@nestjs/common";
import {
  type CityTransferInfo,
  type PeakFactInfo,
  type SourceCitation,
  type TrekImageCreditInfo,
  isStale,
} from "@yompi/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service.js";

interface SourceColumns {
  sourceName: string;
  sourceUrl: string;
  verifiedAt: Date;
}

function toCitation({ sourceName, sourceUrl, verifiedAt }: SourceColumns): SourceCitation {
  return {
    name: sourceName,
    url: sourceUrl,
    verifiedAt: verifiedAt.toISOString().slice(0, 10),
    stale: isStale(verifiedAt),
  };
}

@Injectable()
export class ReferenceDataService {
  constructor(private readonly prisma: PrismaService) {}

  async listPeakFacts(): Promise<PeakFactInfo[]> {
    const facts = await this.prisma.client.peakFact.findMany({ orderBy: { worldRank: "asc" } });

    return facts.map((fact) => ({
      name: fact.name,
      heightM: fact.heightM,
      worldRank: fact.worldRank,
      borders: fact.borders,
      firstAscent: { date: fact.firstAscentDate, climbers: fact.firstAscentClimbers },
      firstWinterAscent:
        fact.firstWinterAscentDate && fact.firstWinterAscentClimbers
          ? { date: fact.firstWinterAscentDate, climbers: fact.firstWinterAscentClimbers }
          : null,
      source: toCitation(fact),
    }));
  }

  async listImageCredits(): Promise<TrekImageCreditInfo[]> {
    const credits = await this.prisma.client.trekImageCredit.findMany({
      include: { trek: { select: { slug: true } } },
    });

    return credits.map(({ trek, author, license, licenseUrl, sourceUrl }) => ({
      trekSlug: trek.slug,
      author,
      license,
      licenseUrl,
      sourceUrl,
    }));
  }

  async getCityTransfer(): Promise<CityTransferInfo> {
    const options = await this.prisma.client.cityTransferOption.findMany({
      orderBy: { sortOrder: "asc" },
    });

    return {
      options: options.map(({ mode, duration }) => ({ mode, duration })),
      source: options.length > 0 ? toCitation(options[0]) : null,
    };
  }
}
