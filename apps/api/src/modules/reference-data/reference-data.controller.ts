import { Controller, Get, Header } from "@nestjs/common";
import type { CityTransferInfo, PeakFactInfo, TrekImageCreditInfo } from "@yompi/shared";
import { ReferenceDataService } from "./reference-data.service.js";

@Controller()
export class ReferenceDataController {
  constructor(private readonly referenceData: ReferenceDataService) {}

  @Get("peak-facts")
  @Header("Cache-Control", "no-cache")
  peakFacts(): Promise<PeakFactInfo[]> {
    return this.referenceData.listPeakFacts();
  }

  @Get("trek-image-credits")
  @Header("Cache-Control", "no-cache")
  imageCredits(): Promise<TrekImageCreditInfo[]> {
    return this.referenceData.listImageCredits();
  }

  @Get("city-transfers")
  @Header("Cache-Control", "no-cache")
  cityTransfer(): Promise<CityTransferInfo> {
    return this.referenceData.getCityTransfer();
  }
}
