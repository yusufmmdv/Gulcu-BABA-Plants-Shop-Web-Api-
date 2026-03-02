using Microsoft.Extensions.Configuration;
using PlantsShop.Application.Interfaces;
using System.Net;
using System.Net.Mail;

namespace PlantsShop.Infrastructure.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }

        public async Task SendEmailConfirmationAsync(string toEmail, string userName, string confirmationLink)
        {
            var smtpHost = _config["Email:SmtpHost"]!;
            var smtpPort = int.Parse(_config["Email:SmtpPort"]!);
            var smtpUser = _config["Email:SmtpUser"]!;
            var smtpPass = _config["Email:SmtpPass"]!;
            var fromName = _config["Email:FromName"] ?? "Verdant Plants";

            var subject = "Welcome to Gulcu Baba ?? — Confirm your email";
            var body = $@"<!DOCTYPE html>
<html lang=""en"">
<head>
  <meta charset=""UTF-8"">
  <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
  <title>Confirm your email</title>
</head>
<body style=""margin:0;padding:0;background-color:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;"">
  <table width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background:#f3f4f6;padding:40px 0;"">
    <tr>
      <td align=""center"">
        <table width=""580"" cellpadding=""0"" cellspacing=""0"" style=""background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:580px;width:100%;"">

          <!-- Header -->
          <tr>
            <td style=""background:linear-gradient(135deg,#1b4332 0%,#2d6a4f 100%);padding:40px 48px;text-align:center;"">
              <div style=""font-size:36px;margin-bottom:8px;"">??</div>
              <h1 style=""color:#ffffff;margin:0;font-size:26px;font-weight:700;letter-spacing:1px;"">Gulcu Baba</h1>
              <p style=""color:#b7e4c7;margin:6px 0 0;font-size:14px;"">Your green journey starts here</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style=""padding:48px;"">
              <h2 style=""color:#1a1a1a;font-size:22px;margin:0 0 16px;"">Hi {userName}! ??</h2>
              <p style=""color:#4b5563;font-size:15px;line-height:1.7;margin:0 0 24px;"">
                Thanks for joining <strong>Gulcu Baba</strong>! We're excited to have you.<br>
                Just one more step — please confirm your email address to activate your account.
              </p>

              <!-- Button -->
              <table width=""100%"" cellpadding=""0"" cellspacing=""0"">
                <tr>
                  <td align=""center"" style=""padding:8px 0 32px;"">
                    <a href=""{confirmationLink}""
                       style=""display:inline-block;background:linear-gradient(135deg,#1b4332,#2d6a4f);color:#ffffff;text-decoration:none;padding:16px 40px;border-radius:50px;font-size:15px;font-weight:600;letter-spacing:0.5px;box-shadow:0 4px 14px rgba(45,106,79,0.4);"">
                      ? Confirm Email Address
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Divider -->
              <hr style=""border:none;border-top:1px solid #e5e7eb;margin:0 0 24px;"">

              <p style=""color:#6b7280;font-size:13px;line-height:1.6;margin:0 0 8px;"">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style=""margin:0 0 24px;"">
                <a href=""{confirmationLink}"" style=""color:#2d6a4f;font-size:12px;word-break:break-all;"">{confirmationLink}</a>
              </p>

              <!-- Info box -->
              <table width=""100%"" cellpadding=""0"" cellspacing=""0"">
                <tr>
                  <td style=""background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:16px 20px;"">
                    <p style=""color:#166534;font-size:13px;margin:0;line-height:1.6;"">
                      ? This link expires in <strong>24 hours</strong>.<br>
                      ?? If you didn't create this account, you can safely ignore this email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style=""background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 48px;text-align:center;"">
              <p style=""color:#9ca3af;font-size:12px;margin:0 0 6px;"">
                © 2026 Gulcu Baba. All rights reserved.
              </p>
              <p style=""color:#9ca3af;font-size:12px;margin:0;"">
                You're receiving this because you signed up at Gulcu Baba.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>";

            using var client = new SmtpClient(smtpHost, smtpPort)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(smtpUser, smtpPass)
            };

            var mail = new MailMessage
            {
                From = new MailAddress(smtpUser, fromName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };
            mail.To.Add(toEmail);

            await client.SendMailAsync(mail);
        }

        public async Task SendContactMessageAsync(string fromName, string fromEmail, string subject, string message)
        {
            var smtpHost = _config["Email:SmtpHost"]!;
            var smtpPort = int.Parse(_config["Email:SmtpPort"]!);
            var smtpUser = _config["Email:SmtpUser"]!;
            var smtpPass = _config["Email:SmtpPass"]!;
            var fromNameConfig = _config["Email:FromName"] ?? "Gulcu Baba";

            var body = $@"<!DOCTYPE html>
<html lang=""en"">
<head><meta charset=""UTF-8""><title>New Contact Message</title></head>
<body style=""margin:0;padding:0;background-color:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;"">
  <table width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background:#f3f4f6;padding:40px 0;"">
    <tr>
      <td align=""center"">
        <table width=""580"" cellpadding=""0"" cellspacing=""0"" style=""background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:580px;width:100%;"">
          <tr>
            <td style=""background:linear-gradient(135deg,#1b4332 0%,#2d6a4f 100%);padding:32px 48px;text-align:center;"">
              <div style=""font-size:32px;margin-bottom:8px;"">??</div>
              <h1 style=""color:#ffffff;margin:0;font-size:22px;font-weight:700;"">Gulcu Baba</h1>
              <p style=""color:#b7e4c7;margin:6px 0 0;font-size:13px;"">New contact message received</p>
            </td>
          </tr>
          <tr>
            <td style=""padding:40px 48px;"">
              <table width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:20px;margin-bottom:24px;"">
                <tr><td style=""padding:8px 20px;""><strong style=""color:#166534;"">From:</strong> <span style=""color:#374151;"">{fromName}</span></td></tr>
                <tr><td style=""padding:8px 20px;""><strong style=""color:#166534;"">Email:</strong> <a href=""mailto:{fromEmail}"" style=""color:#2d6a4f;"">{fromEmail}</a></td></tr>
                <tr><td style=""padding:8px 20px;""><strong style=""color:#166534;"">Subject:</strong> <span style=""color:#374151;"">{subject}</span></td></tr>
              </table>
              <h3 style=""color:#1a1a1a;font-size:16px;margin:0 0 12px;"">Message:</h3>
              <div style=""background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:20px;color:#374151;font-size:15px;line-height:1.7;white-space:pre-wrap;"">{message}</div>
            </td>
          </tr>
          <tr>
            <td style=""background:#f9fafb;border-top:1px solid #e5e7eb;padding:20px 48px;text-align:center;"">
              <p style=""color:#9ca3af;font-size:12px;margin:0;"">© 2026 Gulcu Baba. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>";

            using var client = new SmtpClient(smtpHost, smtpPort)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(smtpUser, smtpPass)
            };

            var mail = new MailMessage
            {
                From = new MailAddress(smtpUser, fromNameConfig),
                Subject = $"[Contact] {subject}",
                Body = body,
                IsBodyHtml = true,
                ReplyToList = { new MailAddress(fromEmail, fromName) }
            };
            mail.To.Add(smtpUser);

            await client.SendMailAsync(mail);
        }

        public async Task SendPasswordResetAsync(string toEmail, string userName, string resetLink)
        {
            var smtpHost = _config["Email:SmtpHost"]!;
            var smtpPort = int.Parse(_config["Email:SmtpPort"]!);
            var smtpUser = _config["Email:SmtpUser"]!;
            var smtpPass = _config["Email:SmtpPass"]!;
            var fromName = _config["Email:FromName"] ?? "Gulcu Baba";

            var subject = "Reset your Gulcu Baba password";
            var body = $@"<!DOCTYPE html>
<html lang=""en"">
<head>
  <meta charset=""UTF-8"">
  <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
  <title>Reset your password</title>
</head>
<body style=""margin:0;padding:0;background-color:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;"">
  <table width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background:#f3f4f6;padding:40px 0;"">
    <tr>
      <td align=""center"">
        <table width=""580"" cellpadding=""0"" cellspacing=""0"" style=""background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:580px;width:100%;"">
          <tr>
            <td style=""background:linear-gradient(135deg,#1b4332 0%,#2d6a4f 100%);padding:40px 48px;text-align:center;"">
              <h1 style=""color:#ffffff;margin:0;font-size:26px;font-weight:700;letter-spacing:1px;"">Gulcu Baba</h1>
              <p style=""color:#b7e4c7;margin:6px 0 0;font-size:14px;"">Password Reset Request</p>
            </td>
          </tr>
          <tr>
            <td style=""padding:48px;"">
              <h2 style=""color:#1a1a1a;font-size:22px;margin:0 0 16px;"">Hi {userName},</h2>
              <p style=""color:#4b5563;font-size:15px;line-height:1.7;margin:0 0 24px;"">
                We received a request to reset your password. Click the button below to set a new password.
              </p>
              <table width=""100%"" cellpadding=""0"" cellspacing=""0"">
                <tr>
                  <td align=""center"" style=""padding:8px 0 32px;"">
                    <a href=""{resetLink}"" style=""display:inline-block;background:linear-gradient(135deg,#1b4332,#2d6a4f);color:#ffffff;text-decoration:none;padding:16px 40px;border-radius:50px;font-size:15px;font-weight:600;letter-spacing:0.5px;box-shadow:0 4px 14px rgba(45,106,79,0.4);"">
                      Reset My Password
                    </a>
                  </td>
                </tr>
              </table>
              <hr style=""border:none;border-top:1px solid #e5e7eb;margin:0 0 24px;"">
              <p style=""color:#6b7280;font-size:13px;line-height:1.6;margin:0 0 8px;"">
                If the button doesn't work, copy and paste this link:
              </p>
              <p style=""margin:0 0 24px;"">
                <a href=""{resetLink}"" style=""color:#2d6a4f;font-size:12px;word-break:break-all;"">{resetLink}</a>
              </p>
              <table width=""100%"" cellpadding=""0"" cellspacing=""0"">
                <tr>
                  <td style=""background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:16px 20px;"">
                    <p style=""color:#166534;font-size:13px;margin:0;line-height:1.6;"">
                      This link expires in <strong>1 hour</strong>.<br>
                      If you didn't request a password reset, you can safely ignore this email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style=""background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 48px;text-align:center;"">
              <p style=""color:#9ca3af;font-size:12px;margin:0;"">2026 Gulcu Baba. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>";

            using var client = new SmtpClient(smtpHost, smtpPort)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(smtpUser, smtpPass)
            };

            var mail = new MailMessage
            {
                From = new MailAddress(smtpUser, fromName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };
            mail.To.Add(toEmail);

            await client.SendMailAsync(mail);
        }

        public async Task SendOrderStatusUpdateAsync(string toEmail, string userName, int orderId, string newStatus, decimal totalAmount)
        {
            var smtpHost = _config["Email:SmtpHost"]!;
            var smtpPort = int.Parse(_config["Email:SmtpPort"]!);
            var smtpUser = _config["Email:SmtpUser"]!;
            var smtpPass = _config["Email:SmtpPass"]!;
            var fromName = _config["Email:FromName"] ?? "Gulcu Baba";

            var statusEmoji = newStatus switch
            {
                "Processing" => "??",
                "Shipped"    => "??",
                "Delivered"  => "?",
                "Cancelled"  => "?",
                _            => "??"
            };

            var subject = $"Order #{orderId} Update — {newStatus}";
            var body = $@"<!DOCTYPE html>
<html lang=""en"">
<head><meta charset=""UTF-8""><meta name=""viewport"" content=""width=device-width,initial-scale=1.0""><title>Order Update</title></head>
<body style=""margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;"">
  <table width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background:#f3f4f6;padding:40px 0;"">
    <tr><td align=""center"">
      <table width=""580"" cellpadding=""0"" cellspacing=""0"" style=""background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:580px;width:100%;"">
        <tr>
          <td style=""background:linear-gradient(135deg,#1b4332 0%,#2d6a4f 100%);padding:36px 48px;text-align:center;"">
            <div style=""font-size:40px;margin-bottom:8px;"">{statusEmoji}</div>
            <h1 style=""color:#fff;margin:0;font-size:24px;font-weight:700;"">Order Status Updated</h1>
            <p style=""color:#b7e4c7;margin:6px 0 0;font-size:14px;"">Gulcu Baba — Your Plant Store</p>
          </td>
        </tr>
        <tr>
          <td style=""padding:40px 48px;"">
            <p style=""color:#374151;font-size:15px;margin:0 0 20px;"">Hi <strong>{userName}</strong>,</p>
            <p style=""color:#4b5563;font-size:15px;line-height:1.7;margin:0 0 28px;"">
              Your order status has been updated. Here are the details:
            </p>
            <table width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;margin-bottom:28px;"">
              <tr><td style=""padding:16px 24px;border-bottom:1px solid #d1fae5;"">
                <span style=""color:#6b7280;font-size:13px;"">Order Number</span>
                <div style=""color:#111827;font-size:16px;font-weight:700;margin-top:2px;"">#{orderId}</div>
              </td></tr>
              <tr><td style=""padding:16px 24px;border-bottom:1px solid #d1fae5;"">
                <span style=""color:#6b7280;font-size:13px;"">New Status</span>
                <div style=""color:#166534;font-size:16px;font-weight:700;margin-top:2px;"">{statusEmoji} {newStatus}</div>
              </td></tr>
              <tr><td style=""padding:16px 24px;"">
                <span style=""color:#6b7280;font-size:13px;"">Order Total</span>
                <div style=""color:#111827;font-size:16px;font-weight:700;margin-top:2px;"">${totalAmount:F2}</div>
              </td></tr>
            </table>
            <p style=""color:#6b7280;font-size:13px;margin:0;"">
              Questions? Reply to this email or contact us at our website.
            </p>
          </td>
        </tr>
        <tr>
          <td style=""background:#f9fafb;border-top:1px solid #e5e7eb;padding:20px 48px;text-align:center;"">
            <p style=""color:#9ca3af;font-size:12px;margin:0;"">© 2026 Gulcu Baba. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>";

            using var client = new SmtpClient(smtpHost, smtpPort)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(smtpUser, smtpPass)
            };

            var mail = new MailMessage
            {
                From = new MailAddress(smtpUser, fromName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };
            mail.To.Add(toEmail);

            await client.SendMailAsync(mail);
        }
    }
}
