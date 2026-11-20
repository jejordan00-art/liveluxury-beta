/**
 * apps/api/src/compliance/compliance-controller.ts
 * Controlador HTTP de cumplimiento: edad, región, envío/revisión KYC y consentimiento - Fase 10.B
 */

import { ComplianceEngine } from './compliance-engine.ts';
import type {
  AgeAndRegionCheckInput,
  AgeAndRegionCheckResult,
  ConsentRecord,
  KycRecord,
  KycSubmissionInput,
} from './types.ts';
import type { ApiErrorResponse, ApiResponse } from '@platform/shared';

export interface HttpHandlerResult<T> {
  status: number;
  body: ApiResponse<T> | ApiErrorResponse;
}

export class ComplianceController {
  private readonly engine: ComplianceEngine;

  constructor(engine: ComplianceEngine) {
    this.engine = engine;
  }

  /**
   * POST /api/compliance/age-region
   */
  public handleAgeAndRegionCheck(
    body: Partial<AgeAndRegionCheckInput>
  ): HttpHandlerResult<AgeAndRegionCheckResult> {
    if (!body?.birthDateIso || !body?.countryCode) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Los campos birthDateIso y countryCode son obligatorios.',
          },
        },
      };
    }

    const res = this.engine.verifyAgeAndRegion({
      birthDateIso: body.birthDateIso,
      countryCode: body.countryCode,
      referenceDateIso: body.referenceDateIso,
    });

    if (!res.allowed) {
      const status = res.reasonCode === 'INVALID_BIRTHDATE' ? 400 : 403;
      return {
        status,
        body: {
          success: false,
          error: {
            code: res.reasonCode ?? 'COMPLIANCE_DENIED',
            message: res.message,
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        data: res,
      },
    };
  }

  /**
   * POST /api/compliance/kyc/submit
   */
  public handleSubmitKyc(
    body: Partial<KycSubmissionInput>
  ): HttpHandlerResult<KycRecord> {
    if (
      !body?.userId ||
      !body?.fullName ||
      !body?.documentNumber ||
      !body?.documentCountry ||
      !body?.birthDateIso
    ) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Todos los datos de identidad y fecha de nacimiento son obligatorios.',
          },
        },
      };
    }

    const result = this.engine.submitKyc({
      userId: body.userId,
      fullName: body.fullName,
      documentNumber: body.documentNumber,
      documentCountry: body.documentCountry,
      birthDateIso: body.birthDateIso,
    });

    if (result.record.status === 'BLOCKED_NO_PROVIDER') {
      return {
        status: 503,
        body: {
          success: false,
          error: {
            code: 'PROVIDER_NOT_CONFIGURED',
            message: result.error ?? 'Proveedor KYC no configurado.',
          },
        },
      };
    }

    if (!result.accepted) {
      return {
        status: 422,
        body: {
          success: false,
          error: {
            code: 'KYC_REJECTED',
            message: result.error ?? 'Solicitud KYC rechazada por requisitos de cumplimiento.',
          },
        },
      };
    }

    return {
      status: 201,
      body: {
        success: true,
        data: result.record,
      },
    };
  }

  /**
   * POST /api/compliance/kyc/review
   */
  public handleAdminReviewKyc(body: {
    userId?: string;
    adminId?: string;
    adminRole?: string;
    approve?: boolean;
    reason?: string;
  }): HttpHandlerResult<KycRecord> {
    if (body?.adminRole !== 'ADMIN') {
      return {
        status: 403,
        body: {
          success: false,
          error: {
            code: 'FORBIDDEN_ROLE',
            message: 'Solo un administrador puede revisar solicitudes KYC.',
          },
        },
      };
    }

    if (!body?.userId || !body?.adminId || typeof body?.approve !== 'boolean') {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'userId, adminId y approve son obligatorios.',
          },
        },
      };
    }

    try {
      const updated = this.engine.reviewKycByAdmin(
        body.userId,
        body.adminId,
        body.approve,
        body.reason
      );
      return {
        status: 200,
        body: {
          success: true,
          data: updated,
        },
      };
    } catch (err) {
      return {
        status: 409,
        body: {
          success: false,
          error: {
            code: 'KYC_REVIEW_CONFLICT',
            message: err instanceof Error ? err.message : 'No fue posible procesar la revisión KYC.',
          },
        },
      };
    }
  }

  /**
   * POST /api/compliance/consent
   */
  public handleConsentAction(body: {
    userId?: string;
    action?: 'SIGN' | 'REVOKE';
    version?: string;
  }): HttpHandlerResult<ConsentRecord> {
    if (!body?.userId || (body?.action !== 'SIGN' && body?.action !== 'REVOKE')) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'userId y action (SIGN | REVOKE) son obligatorios.',
          },
        },
      };
    }

    if (body.action === 'SIGN') {
      if (!body.version || !body.version.trim()) {
        return {
          status: 400,
          body: {
            success: false,
            error: {
              code: 'INVALID_INPUT',
              message: 'La versión del consentimiento es obligatoria para firmar.',
            },
          },
        };
      }
      const signed = this.engine.signConsent(body.userId, body.version);
      return {
        status: 200,
        body: {
          success: true,
          data: signed,
        },
      };
    }

    const revoked = this.engine.revokeConsent(body.userId);
    return {
      status: 200,
      body: {
        success: true,
        data: revoked,
      },
    };
  }
}
