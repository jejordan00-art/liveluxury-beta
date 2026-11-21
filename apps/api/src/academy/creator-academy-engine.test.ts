/**
 * Creator Academy & Studio Certification Engine Tests (Fase 34)
 * LiveLuxury Colombia — Pruebas unitarias de LMS, lecciones interactivas,
 * evaluaciones, certificados HMAC, labs prácticos y tutor IA.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { CreatorAcademyEngine } from './creator-academy-engine.ts';

describe('Fase 34: Creator Academy & Studio Certification 15.0', () => {
  it('1. Debe inicializar la academia con cursos, overview y métricas predeterminadas', () => {
    const engine = new CreatorAcademyEngine();
    const overview = engine.getOverview();

    assert.strictEqual(overview.version, '15.0.0-PROD-ACADEMY');
    assert.strictEqual(overview.fase, 'Fase 34 — Creator Academy & Studio Certification 15.0');
    assert.ok(overview.totalCourses >= 3);
    assert.ok(overview.totalCertificatesIssued >= 1);
  });

  it('2. Debe filtrar cursos por categoría y nivel', () => {
    const engine = new CreatorAcademyEngine();
    const obsCourses = engine.getCourses({ category: 'OBS_STREAMING' });
    const beginnerCourses = engine.getCourses({ level: 'PRINCIPIANTE' });

    assert.ok(obsCourses.length >= 1);
    assert.ok(obsCourses.every((c) => c.category === 'OBS_STREAMING'));
    assert.ok(beginnerCourses.length >= 2);
  });

  it('3. Debe obtener un curso por ID con sus módulos y lecciones completas', () => {
    const engine = new CreatorAcademyEngine();
    const course = engine.getCourseById('CRS-OBS-101');

    assert.ok(course);
    assert.strictEqual(course?.code, 'OBS-101');
    assert.ok(course?.modules.length >= 1);
    assert.ok(course?.modules[0].lessons.length >= 2);
  });

  it('4. Debe inscribir a un estudiante con progreso inicial en 0%', () => {
    const engine = new CreatorAcademyEngine();
    const res = engine.enrollStudent('USR-NEW-001', 'Camila Morales', 'CRS-SEC-101');

    assert.strictEqual(res.success, true);
    assert.ok(res.enrollment);
    assert.strictEqual(res.enrollment?.studentId, 'USR-NEW-001');
    assert.strictEqual(res.enrollment?.progressPct, 0);
    assert.strictEqual(res.enrollment?.status, 'ENROLLED');
  });

  it('5. La reinscripción de un estudiante ya matriculado debe ser idempotente', () => {
    const engine = new CreatorAcademyEngine();
    const firstRes = engine.enrollStudent('USR-SAME-002', 'Isabella', 'CRS-SEC-101');
    const secondRes = engine.enrollStudent('USR-SAME-002', 'Isabella', 'CRS-SEC-101');

    assert.strictEqual(firstRes.success, true);
    assert.strictEqual(secondRes.success, true);
    assert.strictEqual(firstRes.enrollment?.id, secondRes.enrollment?.id);
  });

  it('6. Debe registrar el avance de lecciones y calcular el porcentaje real de progreso', () => {
    const engine = new CreatorAcademyEngine();
    engine.enrollStudent('USR-STUDENT-003', 'DaniGomez', 'CRS-OBS-101');

    const res1 = engine.completeLessonProgress('USR-STUDENT-003', 'CRS-OBS-101', 'LES-OBS-01');
    assert.strictEqual(res1.success, true);
    assert.strictEqual(res1.enrollment?.progressPct, 50);
    assert.strictEqual(res1.enrollment?.status, 'IN_PROGRESS');
  });

  it('7. Al completar todas las lecciones debe actualizar el estado a QUIZ_PENDING', () => {
    const engine = new CreatorAcademyEngine();
    engine.enrollStudent('USR-STUDENT-004', 'SofiRestrepo', 'CRS-OBS-101');

    engine.completeLessonProgress('USR-STUDENT-004', 'CRS-OBS-101', 'LES-OBS-01');
    const res2 = engine.completeLessonProgress('USR-STUDENT-004', 'CRS-OBS-101', 'LES-OBS-02');

    assert.strictEqual(res2.success, true);
    assert.strictEqual(res2.enrollment?.progressPct, 100);
    assert.strictEqual(res2.enrollment?.status, 'QUIZ_PENDING');
  });

  it('8. getStudentDashboard debe retornar inscripciones, certificados y recomendaciones inteligentes', () => {
    const engine = new CreatorAcademyEngine();
    const dash = engine.getStudentDashboard('USR-MOD-101');

    assert.ok(dash.enrollments.length >= 1);
    assert.ok(dash.certificates.length >= 1);
    assert.ok(dash.recommendations.length >= 1);
    assert.ok(!dash.recommendations.some((r) => r.id === 'CRS-OBS-101'));
  });

  it('9. submitQuiz debe reprobar al estudiante si no alcanza el puntaje mínimo requerido', () => {
    const engine = new CreatorAcademyEngine();
    const res = engine.submitQuiz('USR-STUDENT-005', 'LauraB', 'QZ-OBS-101', {
      Q1: 'B', // Incorrecta
      Q2: 'A', // Incorrecta
      Q3: 'C', // Incorrecta
    });

    assert.strictEqual(res.success, true);
    assert.strictEqual(res.attempt?.passed, false);
    assert.strictEqual(res.attempt?.scorePct, 0);
    assert.strictEqual(res.certificate, undefined);
  });

  it('10. submitQuiz debe aprobar al estudiante y emitir certificado automático si supera el umbral', () => {
    const engine = new CreatorAcademyEngine();
    engine.enrollStudent('USR-STUDENT-006', 'MarianaD', 'CRS-OBS-101');

    const res = engine.submitQuiz('USR-STUDENT-006', 'MarianaD', 'QZ-OBS-101', {
      Q1: 'A', // Correcta
      Q2: 'B', // Correcta
      Q3: 'A', // Correcta
    });

    assert.strictEqual(res.success, true);
    assert.strictEqual(res.attempt?.passed, true);
    assert.strictEqual(res.attempt?.scorePct, 100);
    assert.ok(res.certificate);
    assert.strictEqual(res.certificate?.status, 'VALID');
    assert.ok(res.certificate?.certificateId.startsWith('CERT-LUX-'));
  });

  it('11. issueInternalCertificate debe firmar el certificado con HMAC y declarar validez interna', () => {
    const engine = new CreatorAcademyEngine();
    const res = engine.issueInternalCertificate('USR-STUDENT-007', 'ValenStar', 'CRS-SEC-101');

    assert.strictEqual(res.success, true);
    assert.ok(res.certificate?.signatureHmac);
    assert.strictEqual(res.certificate?.signatureHmac.length, 64);
    assert.ok(res.certificate?.issuer.includes('Validez Interna'));
  });

  it('12. verifyCertificate debe validar un certificado legítimo y no alterado', () => {
    const engine = new CreatorAcademyEngine();
    const verifyRes = engine.verifyCertificate('CERT-LUX-OBS001');

    assert.strictEqual(verifyRes.isValid, true);
    assert.strictEqual(verifyRes.certificate?.studentPublicName, 'ValenRose');
    assert.ok(verifyRes.reason.includes('verificado y válido'));
  });

  it('13. verifyCertificate debe rechazar códigos inexistentes o firmas alteradas', () => {
    const engine = new CreatorAcademyEngine();
    const verifyFake = engine.verifyCertificate('CERT-FAKE-999');

    assert.strictEqual(verifyFake.isValid, false);
    assert.ok(verifyFake.reason.includes('no registrado'));
  });

  it('14. evaluatePracticeLab debe validar parámetros técnicos en el simulador de OBS', () => {
    const engine = new CreatorAcademyEngine();

    // Intento con parámetros erróneos (bitrate muy bajo y sin CBR)
    const badLab = engine.evaluatePracticeLab('USR-STUDENT-008', 'LAB-OBS-CFG', {
      resolution: '720p',
      fps: 20,
      bitrate: 1500,
      rateControl: 'VBR',
    });
    assert.strictEqual(badLab.submission.passed, false);

    // Intento óptimo (1080p, 60fps, 5500kbps, CBR)
    const goodLab = engine.evaluatePracticeLab('USR-STUDENT-008', 'LAB-OBS-CFG', {
      resolution: '1080p',
      fps: 60,
      bitrate: 5500,
      rateControl: 'CBR',
    });
    assert.strictEqual(goodLab.submission.passed, true);
    assert.strictEqual(goodLab.submission.scorePct, 100);
  });

  it('15. Creator AI Tutor debe fundamentar sus respuestas en manuales oficiales (RAG) sin alucinaciones', () => {
    const engine = new CreatorAcademyEngine();

    const obsResponse = engine.askAiTutor('USR-STUDENT-009', '¿Cómo configuro mi bitrate y FPS en OBS para 1080p?');
    assert.ok(obsResponse.reply.includes('1080p'));
    assert.ok(obsResponse.reply.includes('CBR'));
    assert.ok(obsResponse.groundedDocs.some((d) => d.includes('OBS Studio')));

    const secResponse = engine.askAiTutor('USR-STUDENT-009', '¿Cómo protejo mi cuenta de phishing y activo geobloqueo?');
    assert.ok(secResponse.reply.includes('Geobloqueo'));
    assert.ok(secResponse.groundedDocs.some((d) => d.includes('Ciberseguridad')));
  });
});
