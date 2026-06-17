Current feedbacks we get from users is:



### 1) Guest → Signup → Flow Reset (critical)

**Problem:** User loses course context after signup.

**Fix:**

* Store `courseId + intendedAction(enroll)` in:

  * URL params OR
  * localStorage/sessionStorage
* After signup/login:

  * redirect back to `/course/:id?autoEnroll=true`
  * auto-trigger enrollment if not completed

**Best UX pattern:**

> “Continue where you left off” (not dashboard landing)

---

### 2) Video position + autoplay inconsistency

**Problem:**

* Video starts mid-page
* Autoplay breaks on refresh

**Fix:**

* Lock video into a **sticky top container**
* Maintain playback using:

  * `video.currentTime` saved every 3–5 seconds
  * restore on reload
* Autoplay rules:

  * Only autoplay if `user.isReturning === true`
  * else show play button (browser compliance-safe)

---

### 3) Course information tone (passive → active)

**Problem:** Copy feels descriptive instead of outcome-driven.

**Fix (example shift):**

* Passive: “This course covers React fundamentals…”
* Active:

  > “You will build real-world React apps and deploy them confidently.”

This improves conversion more than UI changes in some cases.

---

### 4) CTA inconsistency across page

**Problem:** Different buttons behaving differently reduces trust.

**Fix:**
Define a single CTA system:

* Primary: **Enroll Now / Continue Learning**
* Secondary: **Preview / Save**
* Tertiary: **Share / Wishlist**

And ensure:

* Same color
* Same placement pattern (sticky bottom or right rail)

---

### 5) Video keeps playing during payment

**Problem:** Context bleed (very distracting UX)

**Fix:**

* On route change to payment:

  ```js
  video.pause()
  video.muted = true
  ```
* Or better:

  * unmount video player completely on checkout route

---

### 6) “Course completed” popup wording issue

**Problem:** Misleading completion state

**Fix:**
Change:

* ❌ “Course Completed”
* ✅ “Module Completed”
* or “Great! You’ve finished this module”

Also add:

> “Next module unlocked”

This reduces confusion significantly.

---

### 7) Missing enrollment success email

**Problem:** Only Razorpay payment email exists

**Fix:**
Trigger after backend confirms:

* payment success webhook → enrollment creation → email service trigger

Email types needed:

* Enrollment confirmation
* Course access details
* “Continue learning” deep link

(Important: Razorpay success ≠ enrollment success always)

---

### 8) “Continue Learning” takes user back to course page incorrectly

**Problem:** No session restoration

**Fix (very important UX fix):**
Instead of redirecting to course landing page:

* Store last watched:

  * `courseId`
  * `moduleId`
  * `lessonId`
  * `timestamp`

Then:

> “Continue Learning” → direct deep link:

```
/course/:id/watch?module=2&lesson=5
```

Even better:

* auto-scroll + auto-play from saved timestamp

---

## Core architectural fix (big picture)

Right now system behaves like:

> “Page-based navigation system”

You need to move toward:

> “State-driven learning system”

That means:

* Enrollment state is global
* Progress is persistent
* Navigation is secondary

---

