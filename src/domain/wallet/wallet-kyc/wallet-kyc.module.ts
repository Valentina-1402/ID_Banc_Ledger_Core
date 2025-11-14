import { Module } from "@nestjs/common";
import { KycProfileController } from "./kyc-profile/kyc-profile.controller";
import { KycProfileService } from "./kyc-profile/kyc-profile.service";
import { QoreIdController } from "./qore-id/qore-id.controller";
import { QoreIdService } from "./qore-id/qore-id.service";

@Module({
    imports: [],
    controllers: [KycProfileController, QoreIdController],
    providers: [
        KycProfileService,
        QoreIdService,
    ],
    exports: [
        KycProfileService,
        QoreIdService,
    ],
})
export class WalletKycModule {}