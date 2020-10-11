// To parse this JSON data, do
//
//     final stripeAddress = stripeAddressFromJson(jsonString);

import 'dart:convert';

StripeAddress stripeAddressFromJson(String str) => StripeAddress.fromJson(json.decode(str));

String stripeAddressToJson(StripeAddress data) => json.encode(data.toJson());

class StripeAddress {
    StripeAddress({
        this.city,
        this.country,
        this.line1,
        this.line2,
        this.postalCode,
        this.state,
    });

    String city;
    String country;
    String line1;
    String line2;
    String postalCode;
    String state;

    factory StripeAddress.fromJson(Map<String, dynamic> json) => StripeAddress(
        city: json["city"],
        country: json["country"],
        line1: json["line1"],
        line2: json["line2"],
        postalCode: json["postal_code"],
        state: json["state"],
    );

    Map<String, dynamic> toJson() => {
        "city": city,
        "country": country,
        "line1": line1,
        "line2": line2,
        "postal_code": postalCode,
        "state": state,
    };
}

// To parse this JSON data, do
//
//     final stripeCustomer = stripeCustomerFromJson(jsonString);

StripeCustomer stripeCustomerFromJson(String str) => StripeCustomer.fromJson(json.decode(str));

String stripeCustomerToJson(StripeCustomer data) => json.encode(data.toJson());

class StripeCustomer {
    StripeCustomer({
        this.id,
        this.object,
        this.address,
        this.balance,
        this.created,
        this.currency,
        this.defaultSource,
        this.deliquent,
        this.description,
        this.discount,
        this.email,
        this.invoicePrefix,
        this.invoiceSettings,
        this.livemode,
        this.metadata,
        this.name,
        this.nextInvoiceSequence,
        this.phone,
        this.preferredLocales,
        this.shipping,
        this.sources,
        this.subscriptions,
        this.taxExempt,
        this.taxIds,
    });

    String id;
    String object;
    Address address;
    int balance;
    int created;
    String currency;
    String defaultSource;
    bool deliquent;
    String description;
    String discount;
    String email;
    String invoicePrefix;
    Address invoiceSettings;
    bool livemode;
    Address metadata;
    String name;
    int nextInvoiceSequence;
    String phone;
    List<dynamic> preferredLocales;
    Address shipping;
    Address sources;
    Address subscriptions;
    String taxExempt;
    Address taxIds;

    factory StripeCustomer.fromJson(Map<String, dynamic> json) => StripeCustomer(
        id: json["id"],
        object: json["object"],
        address: Address.fromJson(json["address"]),
        balance: json["balance"],
        created: json["created"],
        currency: json["currency"],
        defaultSource: json["default_source"],
        deliquent: json["deliquent"],
        description: json["description"],
        discount: json["discount"],
        email: json["email"],
        invoicePrefix: json["invoice_prefix"],
        invoiceSettings: Address.fromJson(json["invoice_settings"]),
        livemode: json["livemode"],
        metadata: Address.fromJson(json["metadata"]),
        name: json["name"],
        nextInvoiceSequence: json["next_invoice_sequence"],
        phone: json["phone"],
        preferredLocales: List<dynamic>.from(json["preferred_locales"].map((x) => x)),
        shipping: Address.fromJson(json["shipping"]),
        sources: Address.fromJson(json["sources"]),
        subscriptions: Address.fromJson(json["subscriptions"]),
        taxExempt: json["tax_exempt"],
        taxIds: Address.fromJson(json["tax_ids"]),
    );

    Map<String, dynamic> toJson() => {
        "id": id,
        "object": object,
        "address": address.toJson(),
        "balance": balance,
        "created": created,
        "currency": currency,
        "default_source": defaultSource,
        "deliquent": deliquent,
        "description": description,
        "discount": discount,
        "email": email,
        "invoice_prefix": invoicePrefix,
        "invoice_settings": invoiceSettings.toJson(),
        "livemode": livemode,
        "metadata": metadata.toJson(),
        "name": name,
        "next_invoice_sequence": nextInvoiceSequence,
        "phone": phone,
        "preferred_locales": List<dynamic>.from(preferredLocales.map((x) => x)),
        "shipping": shipping.toJson(),
        "sources": sources.toJson(),
        "subscriptions": subscriptions.toJson(),
        "tax_exempt": taxExempt,
        "tax_ids": taxIds.toJson(),
    };
}

class Address {
    Address();

    factory Address.fromJson(Map<String, dynamic> json) => Address(
    );

    Map<String, dynamic> toJson() => {
    };
}


SubscriptionItem subscriptionItemFromJson(String str) => SubscriptionItem.fromJson(json.decode(str));

String subscriptionItemToJson(SubscriptionItem data) => json.encode(data.toJson());

class SubscriptionItem {
    SubscriptionItem({
        this.hasMore,
        this.totalCount,
        this.url,
    });

    bool hasMore;
    int totalCount;
    String url;

    factory SubscriptionItem.fromJson(Map<String, dynamic> json) => SubscriptionItem(
        hasMore: json["has_more"],
        totalCount: json["total_count"],
        url: json["url"],
    );

    Map<String, dynamic> toJson() => {
        "has_more": hasMore,
        "total_count": totalCount,
        "url": url,
    };
}

StripeProduct stripeProductFromJson(String str) => StripeProduct.fromJson(json.decode(str));

String stripeProductToJson(StripeProduct data) => json.encode(data.toJson());

class StripeProduct {
    StripeProduct({
        this.active,
        this.attributes,
        this.caption,
        this.created,
        this.deactivateOn,
        this.description,
        this.id,
        this.images,
        this.livemode,
        this.metadata,
        this.name,
        this.packageDimensions,
        this.shippable,
        this.statementDescriptor,
        this.type,
        this.unitLabel,
        this.url,
        this.updated,
    });

    bool active;
    Attributes attributes;
    String caption;
    int created;
    Attributes deactivateOn;
    String description;
    String id;
    Attributes images;
    bool livemode;
    Attributes metadata;
    String name;
    Attributes packageDimensions;
    bool shippable;
    String statementDescriptor;
    String type;
    String unitLabel;
    String url;
    int updated;

    factory StripeProduct.fromJson(Map<String, dynamic> json) => StripeProduct(
        active: json["active"],
        attributes: Attributes.fromJson(json["attributes"]),
        caption: json["caption"],
        created: json["created"],
        deactivateOn: Attributes.fromJson(json["deactivate_on"]),
        description: json["description"],
        id: json["id"],
        images: Attributes.fromJson(json["images"]),
        livemode: json["livemode"],
        metadata: Attributes.fromJson(json["metadata"]),
        name: json["name"],
        packageDimensions: Attributes.fromJson(json["package_dimensions"]),
        shippable: json["shippable"],
        statementDescriptor: json["statement_descriptor"],
        type: json["type"],
        unitLabel: json["unit_label"],
        url: json["url"],
        updated: json["updated"],
    );

    Map<String, dynamic> toJson() => {
        "active": active,
        "attributes": attributes.toJson(),
        "caption": caption,
        "created": created,
        "deactivate_on": deactivateOn.toJson(),
        "description": description,
        "id": id,
        "images": images.toJson(),
        "livemode": livemode,
        "metadata": metadata.toJson(),
        "name": name,
        "package_dimensions": packageDimensions.toJson(),
        "shippable": shippable,
        "statement_descriptor": statementDescriptor,
        "type": type,
        "unit_label": unitLabel,
        "url": url,
        "updated": updated,
    };
}

class Attributes {
    Attributes();

    factory Attributes.fromJson(Map<String, dynamic> json) => Attributes(
    );

    Map<String, dynamic> toJson() => {
    };
}

// To parse this JSON data, do
//
//     final stripePlan = stripePlanFromJson(jsonString);

StripePlan stripePlanFromJson(String str) => StripePlan.fromJson(json.decode(str));

String stripePlanToJson(StripePlan data) => json.encode(data.toJson());

class StripePlan {
    StripePlan({
        this.active,
        this.aggregateUsage,
        this.amount,
        this.amountDecimal,
        this.billingScheme,
        this.created,
        this.currency,
        this.deleted,
        this.id,
        this.interval,
        this.intervalCount,
        this.livemode,
        this.metadata,
        this.nickname,
        this.product,
        this.tiers,
        this.tiersMode,
        this.transformUsage,
        this.trialPeriodDays,
        this.usageType,
    });

    bool active;
    String aggregateUsage;
    int amount;
    String amountDecimal;
    String billingScheme;
    int created;
    String currency;
    bool deleted;
    String id;
    String interval;
    int intervalCount;
    bool livemode;
    Metadata metadata;
    String nickname;
    Metadata product;
    Metadata tiers;
    String tiersMode;
    Metadata transformUsage;
    int trialPeriodDays;
    String usageType;

    factory StripePlan.fromJson(Map<String, dynamic> json) => StripePlan(
        active: json["active"],
        aggregateUsage: json["aggregate_usage"],
        amount: json["amount"],
        amountDecimal: json["amount_decimal"],
        billingScheme: json["billing_scheme"],
        created: json["created"],
        currency: json["currency"],
        deleted: json["deleted"],
        id: json["id"],
        interval: json["interval"],
        intervalCount: json["interval_count"],
        livemode: json["livemode"],
        metadata: Metadata.fromJson(json["metadata"]),
        nickname: json["nickname"],
        product: Metadata.fromJson(json["product"]),
        tiers: Metadata.fromJson(json["tiers"]),
        tiersMode: json["tiers_mode"],
        transformUsage: Metadata.fromJson(json["transform_usage"]),
        trialPeriodDays: json["trial_period_days"],
        usageType: json["usage_type"],
    );

    Map<String, dynamic> toJson() => {
        "active": active,
        "aggregate_usage": aggregateUsage,
        "amount": amount,
        "amount_decimal": amountDecimal,
        "billing_scheme": billingScheme,
        "created": created,
        "currency": currency,
        "deleted": deleted,
        "id": id,
        "interval": interval,
        "interval_count": intervalCount,
        "livemode": livemode,
        "metadata": metadata.toJson(),
        "nickname": nickname,
        "product": product.toJson(),
        "tiers": tiers.toJson(),
        "tiers_mode": tiersMode,
        "transform_usage": transformUsage.toJson(),
        "trial_period_days": trialPeriodDays,
        "usage_type": usageType,
    };
}

class Metadata {
    Metadata();

    factory Metadata.fromJson(Map<String, dynamic> json) => Metadata(
    );

    Map<String, dynamic> toJson() => {
    };
}

StripeSubscription stripeSubscriptionFromJson(String str) => StripeSubscription.fromJson(json.decode(str));

String stripeSubscriptionToJson(StripeSubscription data) => json.encode(data.toJson());

class StripeSubscription {
    StripeSubscription({
        this.applicationFeePercent,
        this.billingCycleAnchor,
        this.billingThresholds,
        this.cancelAt,
        this.cancelAtPeriodEnd,
        this.canceledAt,
        this.collectionMethod,
        this.created,
        this.currentPeriodEnd,
        this.currentPeriodStart,
        this.customer,
        this.daysUntilDue,
        this.defaultPaymentMethod,
        this.defaultSource,
        this.defaultTaxRates,
        this.discount,
        this.endedAt,
        this.id,
        this.items,
        this.latestInvoice,
        this.livemode,
        this.metadata,
        this.nextPendingInvoiceItemInvoice,
        this.object,
        this.onBehalfOf,
        this.pendingInvoiceItemInterval,
        this.pendingSetupIntent,
        this.plan,
        this.quantity,
        this.schedule,
        this.startDate,
        this.status,
        this.transferData,
        this.trialEnd,
        this.trialStart,
        this.taxPercent,
    });

    int applicationFeePercent;
    int billingCycleAnchor;
    BillingThresholds billingThresholds;
    int cancelAt;
    bool cancelAtPeriodEnd;
    int canceledAt;
    String collectionMethod;
    int created;
    int currentPeriodEnd;
    int currentPeriodStart;
    BillingThresholds customer;
    int daysUntilDue;
    BillingThresholds defaultPaymentMethod;
    BillingThresholds defaultSource;
    List<dynamic> defaultTaxRates;
    BillingThresholds discount;
    int endedAt;
    String id;
    BillingThresholds items;
    BillingThresholds latestInvoice;
    bool livemode;
    BillingThresholds metadata;
    int nextPendingInvoiceItemInvoice;
    String object;
    BillingThresholds onBehalfOf;
    BillingThresholds pendingInvoiceItemInterval;
    BillingThresholds pendingSetupIntent;
    BillingThresholds plan;
    int quantity;
    BillingThresholds schedule;
    int startDate;
    String status;
    BillingThresholds transferData;
    int trialEnd;
    int trialStart;
    int taxPercent;

    factory StripeSubscription.fromJson(Map<String, dynamic> json) => StripeSubscription(
        applicationFeePercent: json["application_fee_percent"],
        billingCycleAnchor: json["billing_cycle_anchor"],
        billingThresholds: BillingThresholds.fromJson(json["billing_thresholds"]),
        cancelAt: json["cancel_at"],
        cancelAtPeriodEnd: json["cancel_at_period_end"],
        canceledAt: json["canceled_at"],
        collectionMethod: json["collection_method"],
        created: json["created"],
        currentPeriodEnd: json["current_period_end"],
        currentPeriodStart: json["current_period_start"],
        customer: BillingThresholds.fromJson(json["customer"]),
        daysUntilDue: json["days_until_due"],
        defaultPaymentMethod: BillingThresholds.fromJson(json["default_payment_method"]),
        defaultSource: BillingThresholds.fromJson(json["default_source"]),
        defaultTaxRates: List<dynamic>.from(json["default_tax_rates"].map((x) => x)),
        discount: BillingThresholds.fromJson(json["discount"]),
        endedAt: json["ended_at"],
        id: json["id"],
        items: BillingThresholds.fromJson(json["items"]),
        latestInvoice: BillingThresholds.fromJson(json["latest_invoice"]),
        livemode: json["livemode"],
        metadata: BillingThresholds.fromJson(json["metadata"]),
        nextPendingInvoiceItemInvoice: json["next_pending_invoice_item_invoice"],
        object: json["object"],
        onBehalfOf: BillingThresholds.fromJson(json["on_behalf_of"]),
        pendingInvoiceItemInterval: BillingThresholds.fromJson(json["pending_invoice_item_interval"]),
        pendingSetupIntent: BillingThresholds.fromJson(json["pending_setup_intent"]),
        plan: BillingThresholds.fromJson(json["plan"]),
        quantity: json["quantity"],
        schedule: BillingThresholds.fromJson(json["schedule"]),
        startDate: json["start_date"],
        status: json["status"],
        transferData: BillingThresholds.fromJson(json["transfer_data"]),
        trialEnd: json["trial_end"],
        trialStart: json["trial_start"],
        taxPercent: json["tax_percent"],
    );

    Map<String, dynamic> toJson() => {
        "application_fee_percent": applicationFeePercent,
        "billing_cycle_anchor": billingCycleAnchor,
        "billing_thresholds": billingThresholds.toJson(),
        "cancel_at": cancelAt,
        "cancel_at_period_end": cancelAtPeriodEnd,
        "canceled_at": canceledAt,
        "collection_method": collectionMethod,
        "created": created,
        "current_period_end": currentPeriodEnd,
        "current_period_start": currentPeriodStart,
        "customer": customer.toJson(),
        "days_until_due": daysUntilDue,
        "default_payment_method": defaultPaymentMethod.toJson(),
        "default_source": defaultSource.toJson(),
        "default_tax_rates": List<dynamic>.from(defaultTaxRates.map((x) => x)),
        "discount": discount.toJson(),
        "ended_at": endedAt,
        "id": id,
        "items": items.toJson(),
        "latest_invoice": latestInvoice.toJson(),
        "livemode": livemode,
        "metadata": metadata.toJson(),
        "next_pending_invoice_item_invoice": nextPendingInvoiceItemInvoice,
        "object": object,
        "on_behalf_of": onBehalfOf.toJson(),
        "pending_invoice_item_interval": pendingInvoiceItemInterval.toJson(),
        "pending_setup_intent": pendingSetupIntent.toJson(),
        "plan": plan.toJson(),
        "quantity": quantity,
        "schedule": schedule.toJson(),
        "start_date": startDate,
        "status": status,
        "transfer_data": transferData.toJson(),
        "trial_end": trialEnd,
        "trial_start": trialStart,
        "tax_percent": taxPercent,
    };
}

class BillingThresholds {
    BillingThresholds();

    factory BillingThresholds.fromJson(Map<String, dynamic> json) => BillingThresholds(
    );

    Map<String, dynamic> toJson() => {
    };
}

StripeCustomerSubscriptions stripeCustomerSubscriptionsFromJson(String str) => StripeCustomerSubscriptions.fromJson(json.decode(str));

String stripeCustomerSubscriptionsToJson(StripeCustomerSubscriptions data) => json.encode(data.toJson());

class StripeCustomerSubscriptions {
    StripeCustomerSubscriptions({
        this.hasMore,
        this.totalCount,
        this.url,
        this.data,
    });

    bool hasMore;
    int totalCount;
    String url;
    List<dynamic> data;

    factory StripeCustomerSubscriptions.fromJson(Map<String, dynamic> json) => StripeCustomerSubscriptions(
        hasMore: json["has_more"],
        totalCount: json["total_count"],
        url: json["url"],
        data: List<dynamic>.from(json["data"].map((x) => x)),
    );

    Map<String, dynamic> toJson() => {
        "has_more": hasMore,
        "total_count": totalCount,
        "url": url,
        "data": List<dynamic>.from(data.map((x) => x)),
    };
}


StripeCustomerSubscriptionsResponse stripeCustomerSubscriptionsResponseFromJson(String str) => StripeCustomerSubscriptionsResponse.fromJson(json.decode(str));

String stripeCustomerSubscriptionsResponseToJson(StripeCustomerSubscriptionsResponse data) => json.encode(data.toJson());

class StripeCustomerSubscriptionsResponse {
    StripeCustomerSubscriptionsResponse({
        this.address,
        this.balance,
        this.created,
        this.currency,
        this.defaultSource,
        this.deleted,
        this.delinquent,
        this.description,
        this.discount,
        this.email,
        this.id,
        this.invoicePrefix,
        this.invoiceSettings,
        this.livemode,
        this.metadata,
        this.name,
        this.phone,
        this.preferredLocales,
        this.shipping,
        this.sources,
        this.subscriptions,
        this.taxExempt,
        this.taxIds,
    });

    Address address;
    int balance;
    int created;
    String currency;
    Address defaultSource;
    bool deleted;
    bool delinquent;
    String description;
    Address discount;
    String email;
    String id;
    String invoicePrefix;
    Address invoiceSettings;
    bool livemode;
    Address metadata;
    String name;
    String phone;
    List<dynamic> preferredLocales;
    Address shipping;
    Address sources;
    Address subscriptions;
    String taxExempt;
    Address taxIds;

    factory StripeCustomerSubscriptionsResponse.fromJson(Map<String, dynamic> json) => StripeCustomerSubscriptionsResponse(
        address: Address.fromJson(json["address"]),
        balance: json["balance"],
        created: json["created"],
        currency: json["currency"],
        defaultSource: Address.fromJson(json["default_source"]),
        deleted: json["deleted"],
        delinquent: json["delinquent"],
        description: json["description"],
        discount: Address.fromJson(json["discount"]),
        email: json["email"],
        id: json["id"],
        invoicePrefix: json["invoice_prefix"],
        invoiceSettings: Address.fromJson(json["invoice_settings"]),
        livemode: json["livemode"],
        metadata: Address.fromJson(json["metadata"]),
        name: json["name"],
        phone: json["phone"],
        preferredLocales: List<dynamic>.from(json["preferred_locales"].map((x) => x)),
        shipping: Address.fromJson(json["shipping"]),
        sources: Address.fromJson(json["sources"]),
        subscriptions: Address.fromJson(json["subscriptions"]),
        taxExempt: json["tax_exempt"],
        taxIds: Address.fromJson(json["tax_ids"]),
    );

    Map<String, dynamic> toJson() => {
        "address": address.toJson(),
        "balance": balance,
        "created": created,
        "currency": currency,
        "default_source": defaultSource.toJson(),
        "deleted": deleted,
        "delinquent": delinquent,
        "description": description,
        "discount": discount.toJson(),
        "email": email,
        "id": id,
        "invoice_prefix": invoicePrefix,
        "invoice_settings": invoiceSettings.toJson(),
        "livemode": livemode,
        "metadata": metadata.toJson(),
        "name": name,
        "phone": phone,
        "preferred_locales": List<dynamic>.from(preferredLocales.map((x) => x)),
        "shipping": shipping.toJson(),
        "sources": sources.toJson(),
        "subscriptions": subscriptions.toJson(),
        "tax_exempt": taxExempt,
        "tax_ids": taxIds.toJson(),
    };
}

StripeCard stripeCardFromJson(String str) => StripeCard.fromJson(json.decode(str));

String stripeCardToJson(StripeCard data) => json.encode(data.toJson());

class StripeCard {
    StripeCard({
        this.brand,
        this.checks,
        this.country,
        this.expMonth,
        this.expYear,
        this.fingerprint,
        this.funding,
        this.last4,
        this.threeDSecureUsage,
        this.wallet,
        this.description,
        this.iin,
        this.issuer,
    });

    String brand;
    Checks checks;
    String country;
    int expMonth;
    int expYear;
    String fingerprint;
    String funding;
    String last4;
    ThreeDSecureUsage threeDSecureUsage;
    Wallet wallet;
    String description;
    String iin;
    String issuer;

    factory StripeCard.fromJson(Map<String, dynamic> json) => StripeCard(
        brand: json["brand"],
        checks: Checks.fromJson(json["checks"]),
        country: json["country"],
        expMonth: json["exp_month"],
        expYear: json["exp_year"],
        fingerprint: json["fingerprint"],
        funding: json["funding"],
        last4: json["last4"],
        threeDSecureUsage: ThreeDSecureUsage.fromJson(json["three_d_secure_usage"]),
        wallet: Wallet.fromJson(json["wallet"]),
        description: json["description"],
        iin: json["iin"],
        issuer: json["issuer"],
    );

    Map<String, dynamic> toJson() => {
        "brand": brand,
        "checks": checks.toJson(),
        "country": country,
        "exp_month": expMonth,
        "exp_year": expYear,
        "fingerprint": fingerprint,
        "funding": funding,
        "last4": last4,
        "three_d_secure_usage": threeDSecureUsage.toJson(),
        "wallet": wallet.toJson(),
        "description": description,
        "iin": iin,
        "issuer": issuer,
    };
}

class Checks {
    Checks({
        this.addressLine1Check,
        this.addressPostalCodeCheck,
        this.cvcCheck,
    });

    String addressLine1Check;
    String addressPostalCodeCheck;
    String cvcCheck;

    factory Checks.fromJson(Map<String, dynamic> json) => Checks(
        addressLine1Check: json["address_line1_check"],
        addressPostalCodeCheck: json["address_postal_code_check"],
        cvcCheck: json["cvc_check"],
    );

    Map<String, dynamic> toJson() => {
        "address_line1_check": addressLine1Check,
        "address_postal_code_check": addressPostalCodeCheck,
        "cvc_check": cvcCheck,
    };
}

class ThreeDSecureUsage {
    ThreeDSecureUsage({
        this.supported,
    });

    bool supported;

    factory ThreeDSecureUsage.fromJson(Map<String, dynamic> json) => ThreeDSecureUsage(
        supported: json["supported"],
    );

    Map<String, dynamic> toJson() => {
        "supported": supported,
    };
}

class Wallet {
    Wallet();

    factory Wallet.fromJson(Map<String, dynamic> json) => Wallet(
    );

    Map<String, dynamic> toJson() => {
    };
}

StripePaymentMethod stripePaymentMethodFromJson(String str) => StripePaymentMethod.fromJson(json.decode(str));

String stripePaymentMethodToJson(StripePaymentMethod data) => json.encode(data.toJson());

class StripePaymentMethod {
    StripePaymentMethod({
        this.auBecsDebit,
        this.billingDetails,
        this.card,
        this.cardPresent,
        this.created,
        this.customer,
        this.fpx,
        this.id,
        this.ideal,
        this.livemode,
        this.metadata,
        this.object,
        this.sepaDebit,
        this.type,
    });

    AuBecsDebit auBecsDebit;
    BillingDetails billingDetails;
    AuBecsDebit card;
    AuBecsDebit cardPresent;
    int created;
    AuBecsDebit customer;
    AuBecsDebit fpx;
    String id;
    AuBecsDebit ideal;
    bool livemode;
    AuBecsDebit metadata;
    String object;
    AuBecsDebit sepaDebit;
    String type;

    factory StripePaymentMethod.fromJson(Map<String, dynamic> json) => StripePaymentMethod(
        auBecsDebit: AuBecsDebit.fromJson(json["au_becs_debit"]),
        billingDetails: BillingDetails.fromJson(json["billing_details"]),
        card: AuBecsDebit.fromJson(json["card"]),
        cardPresent: AuBecsDebit.fromJson(json["card_present"]),
        created: json["created"],
        customer: AuBecsDebit.fromJson(json["customer"]),
        fpx: AuBecsDebit.fromJson(json["fpx"]),
        id: json["id"],
        ideal: AuBecsDebit.fromJson(json["ideal"]),
        livemode: json["livemode"],
        metadata: AuBecsDebit.fromJson(json["metadata"]),
        object: json["object"],
        sepaDebit: AuBecsDebit.fromJson(json["sepa_debit"]),
        type: json["type"],
    );

    Map<String, dynamic> toJson() => {
        "au_becs_debit": auBecsDebit.toJson(),
        "billing_details": billingDetails.toJson(),
        "card": card.toJson(),
        "card_present": cardPresent.toJson(),
        "created": created,
        "customer": customer.toJson(),
        "fpx": fpx.toJson(),
        "id": id,
        "ideal": ideal.toJson(),
        "livemode": livemode,
        "metadata": metadata.toJson(),
        "object": object,
        "sepa_debit": sepaDebit.toJson(),
        "type": type,
    };
}

class AuBecsDebit {
    AuBecsDebit();

    factory AuBecsDebit.fromJson(Map<String, dynamic> json) => AuBecsDebit(
    );

    Map<String, dynamic> toJson() => {
    };
}

class BillingDetails {
    BillingDetails({
        this.address,
        this.email,
        this.name,
        this.phone,
    });

    AuBecsDebit address;
    String email;
    String name;
    String phone;

    factory BillingDetails.fromJson(Map<String, dynamic> json) => BillingDetails(
        address: AuBecsDebit.fromJson(json["address"]),
        email: json["email"],
        name: json["name"],
        phone: json["phone"],
    );

    Map<String, dynamic> toJson() => {
        "address": address.toJson(),
        "email": email,
        "name": name,
        "phone": phone,
    };
}

// To parse this JSON data, do
//
//     final stripeSession = stripeSessionFromJson(jsonString);

StripeSession stripeSessionFromJson(String str) => StripeSession.fromJson(json.decode(str));

String stripeSessionToJson(StripeSession data) => json.encode(data.toJson());

class StripeSession {
    StripeSession({
        this.id,
        this.object,
        this.allowPromotionCodes,
        this.amountSubtotal,
        this.amountTotal,
        this.billingAddressCollection,
        this.cancelUrl,
        this.clientReferenceId,
        this.currency,
        this.customer,
        this.customerEmail,
        this.livemode,
        this.locale,
        this.metadata,
        this.mode,
        this.paymentIntent,
        this.paymentMethodTypes,
        this.paymentStatus,
        this.setupIntent,
        this.shipping,
        this.shippingAddressCollection,
        this.submitType,
        this.subscription,
        this.successUrl,
        this.totalDetails,
    });

    String id;
    String object;
    dynamic allowPromotionCodes;
    dynamic amountSubtotal;
    dynamic amountTotal;
    dynamic billingAddressCollection;
    String cancelUrl;
    dynamic clientReferenceId;
    dynamic currency;
    dynamic customer;
    dynamic customerEmail;
    bool livemode;
    dynamic locale;
    Metadata metadata;
    String mode;
    String paymentIntent;
    List<String> paymentMethodTypes;
    String paymentStatus;
    dynamic setupIntent;
    dynamic shipping;
    dynamic shippingAddressCollection;
    dynamic submitType;
    dynamic subscription;
    String successUrl;
    dynamic totalDetails;

    factory StripeSession.fromJson(Map<String, dynamic> json) => StripeSession(
        id: json["id"],
        object: json["object"],
        allowPromotionCodes: json["allow_promotion_codes"],
        amountSubtotal: json["amount_subtotal"],
        amountTotal: json["amount_total"],
        billingAddressCollection: json["billing_address_collection"],
        cancelUrl: json["cancel_url"],
        clientReferenceId: json["client_reference_id"],
        currency: json["currency"],
        customer: json["customer"],
        customerEmail: json["customer_email"],
        livemode: json["livemode"],
        locale: json["locale"],
        metadata: Metadata.fromJson(json["metadata"]),
        mode: json["mode"],
        paymentIntent: json["payment_intent"],
        paymentMethodTypes: List<String>.from(json["payment_method_types"].map((x) => x)),
        paymentStatus: json["payment_status"],
        setupIntent: json["setup_intent"],
        shipping: json["shipping"],
        shippingAddressCollection: json["shipping_address_collection"],
        submitType: json["submit_type"],
        subscription: json["subscription"],
        successUrl: json["success_url"],
        totalDetails: json["total_details"],
    );

    Map<String, dynamic> toJson() => {
        "id": id,
        "object": object,
        "allow_promotion_codes": allowPromotionCodes,
        "amount_subtotal": amountSubtotal,
        "amount_total": amountTotal,
        "billing_address_collection": billingAddressCollection,
        "cancel_url": cancelUrl,
        "client_reference_id": clientReferenceId,
        "currency": currency,
        "customer": customer,
        "customer_email": customerEmail,
        "livemode": livemode,
        "locale": locale,
        "metadata": metadata.toJson(),
        "mode": mode,
        "payment_intent": paymentIntent,
        "payment_method_types": List<dynamic>.from(paymentMethodTypes.map((x) => x)),
        "payment_status": paymentStatus,
        "setup_intent": setupIntent,
        "shipping": shipping,
        "shipping_address_collection": shippingAddressCollection,
        "submit_type": submitType,
        "subscription": subscription,
        "success_url": successUrl,
        "total_details": totalDetails,
    };
}