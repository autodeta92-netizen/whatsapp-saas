"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const auth_module_1 = require("./auth/auth.module");
const user_module_1 = require("./user/user.module");
const organization_module_1 = require("./organization/organization.module");
const whatsapp_module_1 = require("./whatsapp/whatsapp.module");
const contacts_module_1 = require("./contacts/contacts.module");
const campaigns_module_1 = require("./campaigns/campaigns.module");
const inbox_module_1 = require("./inbox/inbox.module");
const billing_module_1 = require("./billing/billing.module");
const analytics_module_1 = require("./analytics/analytics.module");
const queue_module_1 = require("./queue/queue.module");
const common_module_1 = require("./common/common.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            common_module_1.CommonModule,
            auth_module_1.AuthModule,
            user_module_1.UserModule,
            organization_module_1.OrganizationModule,
            whatsapp_module_1.WhatsappModule,
            contacts_module_1.ContactsModule,
            campaigns_module_1.CampaignsModule,
            inbox_module_1.InboxModule,
            billing_module_1.BillingModule,
            analytics_module_1.AnalyticsModule,
            queue_module_1.QueueModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map