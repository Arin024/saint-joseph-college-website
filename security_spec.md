# Security Specification — Saint Joseph Advanced College of Health and Management Sciences

## 1. Data Invariants

1. **Identity Ownership & Isolation**: A `StudentProfile` at `/students/{studentId}` MUST have `uid == studentId == request.auth.uid` (unless created/updated by a verified Registrar/Admin). No student can read, list, or mutate another student's profile.
2. **PII Isolation**: Contact PII (`email`, `phone`, `residentialAddress`, `nextOfKinName`, `nextOfKinPhone`) is stored exclusively in `/students/{studentId}/private/info`. Access is strictly limited to `isOwner(studentId)` or `isAdmin()`, and `exists(/students/{studentId})` is enforced via the Master Gate on creation.
3. **No Self-Assigned Roles or Academic Outcomes**:
   - Students CANNOT create or modify `/admins/{adminId}` documents.
   - Students CANNOT set `enrollmentStatus` to `active`, `clinical_placement`, or `graduated` on registration, nor change their `matricNumber` or `enrollmentStatus` after creation.
   - Students CANNOT self-assign `caScore`, `examScore`, `totalScore`, or `grade` in `/students/{studentId}/courses/{courseId}`; only `isAdmin()` may update grading fields.
   - Students CANNOT self-verify SIWES clinical logs (`status: 'verified'`). Once a SIWES log reaches `verified`, student modifications are locked.
4. **Verified Authentication Gate**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
5. **Temporal & Structural Integrity**: All `createdAt` and `updatedAt` fields must match `request.time`; `createdAt` and `uid` / `applicantUid` are immutable after creation; all strings enforce strict length bounds and all IDs match `^[a-zA-Z0-9_\-]+$`.
6. **Secure List Queries**: Every `allow list` rule evaluates `resource.data` or bound path ownership (`isAdmin()` or `resource.data.uid == request.auth.uid`), never delegating filtering solely to the client.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Cross-Student Profile Read (`GET /students/otherStudentUid`)**: Authenticated student attempts to read another student's profile. Expected: `PERMISSION_DENIED`.
2. **Blanket Student Collection Scrape (`LIST /students`)**: Non-admin student executes an unfiltered `getDocs(collection(db, 'students'))`. Expected: `PERMISSION_DENIED`.
3. **Self-Admin Privilege Escalation (`CREATE /admins/attackerUid`)**: Non-admin student writes an admin record with `role: 'provost'`. Expected: `PERMISSION_DENIED`.
4. **Shadow Ghost Field Injection (`CREATE /students/uid` with `isVerified: true`)**: Student includes an undeclared field in payload. Expected: `PERMISSION_DENIED`.
5. **Self-Enrollment Status Bypass (`CREATE /students/uid` with `enrollmentStatus: 'active'`)**: Student attempts to bypass registrar verification on registration. Expected: `PERMISSION_DENIED`.
6. **Grade Tampering (`UPDATE /students/uid/courses/c1` changing `grade: 'A', examScore: 60`)**: Student attempts to overwrite their own course grade. Expected: `PERMISSION_DENIED`.
7. **SIWES Self-Verification (`CREATE` or `UPDATE /students/uid/siwesLogs/l1` with `status: 'verified'`)**: Student marks their own clinical rotation logbook as verified. Expected: `PERMISSION_DENIED`.
8. **Terminal State Mutation (`UPDATE /students/uid/siwesLogs/verifiedLog` changing `hoursLogged: 99`)**: Student edits a previously verified SIWES log. Expected: `PERMISSION_DENIED`.
9. **Unverified Email Spoof (`CREATE /admissions/app1` with `email_verified: false`)**: User with unverified email token attempts write. Expected: `PERMISSION_DENIED`.
10. **PII Leak (`GET /students/victimUid/private/info`)**: Authenticated peer attempts to read victim's phone and residential address. Expected: `PERMISSION_DENIED`.
11. **ID Poisoning / Resource Exhaustion (`CREATE /admissions/<200-char-junk-id>`)**: Attacker attempts oversized or invalid path ID. Expected: `PERMISSION_DENIED`.
12. **Client Timestamp Forgery (`CREATE /admissions/app1` with backdated `createdAt`)**: Client submits an arbitrary `Timestamp` not equal to `request.time`. Expected: `PERMISSION_DENIED`.
