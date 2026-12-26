# Faculink user guide

Organised by task. All names and e-mail addresses in the examples are invented. Add one screenshot per task (taken with invented data) where marked **[screenshot]**.

## Everyone: sign in for the first time
1. Open the Faculink address you were given.
2. Select **Login** in the top bar. Students without an account select **Register** instead (see "Create a student account").
3. Type your e-mail and password, then select **Sign in**. **[screenshot]**
4. You land on your own page: students on the home page, faculty on **Dashboard**, admins on **Admin Panel**.
*Expected:* your name and role appear in the top bar.

## Student
### Create a student account
Purpose: get access to booking.
1. Select **Register**. 2. Enter your full name, e-mail, a password of 8–72 characters, and the same password again. 3. Select **Create account**. **[screenshot]**
*Expected:* a "Welcome! Your account was created." message and the home page. Only student accounts can be self-registered.

### Book a consultation
Purpose: request time with a faculty member.
1. On the home page, filter by department or mode if you like. 2. Select **Book** on a faculty card. 3. Select a time slot. 4. Check the date matches the slot. 5. Type the purpose (5–150 characters; optional notes). 6. Select **Submit request**. **[screenshot]**
*Expected:* "Request submitted! Wait for faculty to review." The request is Pending.

### Check the status of a request or cancel it
1. Select **My Bookings**. 2. Read the status word on each card (Pending, Approved, Completed, Declined). 3. For a Pending card, select **Cancel** to withdraw it. **[screenshot]**
*Expected:* the status is shown as a word; a cancelled request disappears.

## Faculty
### Publish a consultation slot
1. Select **Schedule**. 2. Choose a future date, a start and an end time. 3. Select **Add slot**. **[screenshot]**
*Expected:* "Slot added for <date>". A slot that overlaps another is refused.

### Review a request
1. Select **Dashboard**. 2. Use the status filter to show Pending. 3. Select **Approve** or **Decline**. After the meeting, select **Complete** on an Approved one. **[screenshot]**
*Expected:* "Booking marked as <status>." The student sees the new status.

### Update your profile
1. Select **Profile**. 2. Change office location, mode, or bio. 3. Select **Save**.

## Admin
### Create a faculty account
1. Select **Admin Panel**. 2. In **Create faculty**, fill in name, e-mail, department, mode, and a temporary password. 3. Select **Create**. 4. Give the person the temporary password privately and ask them to change it. **[screenshot]**
*Expected:* "Faculty account for <name> created."

### Deactivate or delete a user
1. In the user list, choose **Deactivate** (login blocked) or **Delete** (removes the account and its bookings). 2. You cannot do this to your own account or the last admin.

### Download the faculty report
1. Select **Report**. 2. Optionally set From and To dates, then apply. 3. Select **Export CSV** and open the file in Excel. **[screenshot]**
*Expected:* names with ñ show correctly.

### Log out
Select **Logout** in the top bar (any role).

## Troubleshooting

| What you see | What to do |
| --- | --- |
| "Invalid email or password." | Check the e-mail spelling and caps lock. Ask an admin if your account was deactivated. |
| "403 — Forbidden" | You are logged in as a different role than the page needs. Use your own menu. |
| "Sorry, that slot was just taken." | Another student booked it first. Pick another slot. |
| "Please choose a valid future date." | Pick today or later, on the weekday of the slot. |
| "Purpose must be 5–150 characters." | Shorten or lengthen the purpose. |
| A form says the security token is missing or the page shows 403 after a long wait | Your session expired. Reload the page and log in again. |
| Page says "Something went wrong" | Try again in a minute; if it repeats, tell the system owner the time it happened. |
