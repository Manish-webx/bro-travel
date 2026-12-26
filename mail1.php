<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/PHPMailer/PHPMailer.php';
require __DIR__ . '/PHPMailer/SMTP.php';
require __DIR__ . '/PHPMailer/Exception.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: ./');
  exit();
}

date_default_timezone_set('Asia/Kolkata');

$rawName = trim($_POST['name'] ?? '');
$rawPhone = trim($_POST['phone'] ?? '');
$rawEmail = trim($_POST['email'] ?? '');
$rawDestination = trim($_POST['destination'] ?? ($_POST['package'] ?? ''));
$rawTravelers = trim($_POST['travelers'] ?? '');
$rawStyle = trim($_POST['travelStyle'] ?? '');
$rawMessage = trim($_POST['message'] ?? '');
$rawSource = trim($_POST['form_source'] ?? 'HR26 Holidays Website Form');

// Server-side validation matching client rules (letters/spaces only for name, exactly 10 digits for phone)
if (!preg_match('/^[A-Za-z\s]{2,}$/', $rawName) || !preg_match('/^\d{10}$/', $rawPhone)) {
  echo '<script>alert("Please enter a valid name (letters only, min 2 characters) and an exact 10-digit phone number (numbers only)."); window.history.back();</script>';
  exit();
}

$validEmail = filter_var($rawEmail, FILTER_VALIDATE_EMAIL) ? $rawEmail : '';

$name = htmlspecialchars($rawName, ENT_QUOTES, 'UTF-8');
$phone = htmlspecialchars($rawPhone, ENT_QUOTES, 'UTF-8');
$email = $validEmail !== '' ? htmlspecialchars($validEmail, ENT_QUOTES, 'UTF-8') : 'Not Provided';
$destination = $rawDestination !== '' ? htmlspecialchars($rawDestination, ENT_QUOTES, 'UTF-8') : 'Not Specified';
$travelers = $rawTravelers !== '' ? htmlspecialchars($rawTravelers, ENT_QUOTES, 'UTF-8') : '';
$style = $rawStyle !== '' ? htmlspecialchars($rawStyle, ENT_QUOTES, 'UTF-8') : '';
$message = $rawMessage !== '' ? htmlspecialchars($rawMessage, ENT_QUOTES, 'UTF-8') : '';
$formSource = htmlspecialchars($rawSource, ENT_QUOTES, 'UTF-8');
$submittedAt = date('d M Y, h:i A T');

$body = '
<div style="font-family: Arial, Helvetica, sans-serif; font-size: 14px; line-height: 1.6; color: #0f172a; max-width: 640px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden;">
  <div style="background: #06214d; padding: 20px 24px; border-bottom: 4px solid #ca0608;">
    <h2 style="margin: 0; color: #ffffff; font-size: 20px;">
      HR<span style="color: #f8a509;">26</span> Holidays &mdash; New Tour Enquiry
    </h2>
    <p style="margin: 4px 0 0; color: #cbd5e1; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase;">
      Source: ' . $formSource . '
    </p>
  </div>
  <div style="padding: 20px 24px; background: #ffffff;">
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold; width: 38%; border-bottom: 1px solid #e2e8f0;">Traveler Name:</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">' . $name . '</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold; border-bottom: 1px solid #e2e8f0;">Phone / WhatsApp:</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;"><a href="tel:+91' . $phone . '" style="color: #0566b3; font-weight: bold; text-decoration: none;">+91-' . $phone . '</a></td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold; border-bottom: 1px solid #e2e8f0;">Email Address:</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">' . $email . '</td>
      </tr>
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold; border-bottom: 1px solid #e2e8f0;">Destination / Package:</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">' . $destination . '</td>
      </tr>';

if ($travelers !== '') {
  $body .= '
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold; border-bottom: 1px solid #e2e8f0;">No. of Persons:</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">' . $travelers . '</td>
      </tr>';
}

if ($style !== '') {
  $body .= '
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold; border-bottom: 1px solid #e2e8f0;">Way of Travel:</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">' . $style . '</td>
      </tr>';
}

if ($message !== '') {
  $body .= '
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold; vertical-align: top; border-bottom: 1px solid #e2e8f0;">Travel Dates &amp; Preferences:</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">' . nl2br($message) . '</td>
      </tr>';
}

$body .= '
      <tr>
        <td style="padding: 10px 12px; background: #f8fafd; font-weight: bold;">Submitted On:</td>
        <td style="padding: 10px 12px; color: #475569;">' . htmlspecialchars($submittedAt, ENT_QUOTES, 'UTF-8') . '</td>
      </tr>
    </table>
  </div>
</div>';

$mail = new PHPMailer(true);

try {
  // SMTP Settings
  $mail->isSMTP();
  $mail->CharSet = 'UTF-8';
  $mail->Host = 'smtp.hostinger.com';
  $mail->SMTPAuth = true;
  $mail->Username = 'tech@cognivicdigital.com';
  $mail->Password = 'Tech@987--';
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
  $mail->Port = 465;
  $mail->Timeout = 15;

  // Email Settings
  $mail->setFrom('tech@cognivicdigital.com', 'HR26 Holidays');
  $mail->addAddress('manishkushwahaf7@gmail.com', 'HR26 Holidays');
  $mail->addAddress('booking@hr26holidays.com', 'HR26 Holidays');
  if ($validEmail !== '') {
    $mail->addReplyTo($validEmail, $rawName);
  }

  $subjectDest = $rawDestination !== '' ? ' (' . $rawDestination . ')' : '';
  $mail->Subject = 'New Tour Enquiry — ' . $rawName . $subjectDest;
  $mail->isHTML(true);
  $mail->Body = $body;
  $mail->AltBody = "HR26 Holidays - New Tour Enquiry\nName: {$rawName}\nPhone: {$rawPhone}\nEmail: " . ($validEmail ?: 'Not Provided') . "\nDestination / Package: {$rawDestination}\nNo. of Persons: {$rawTravelers}\nWay of Travel: {$rawStyle}\nMessage: {$rawMessage}\nSource: {$rawSource}";

  $mail->send();

  $queryParams = array_filter([
    'name' => $rawName,
    'destination' => $rawDestination,
    'travelers' => $rawTravelers,
    'style' => $rawStyle,
  ], function ($v) {
    return $v !== '';
  });

  $redirectUrl = !empty($queryParams) ? 'thank-you.html?' . http_build_query($queryParams) : 'thank-you.html';
  header('Location: ' . $redirectUrl);
  exit();
} catch (Exception $e) {
  $errorMsg = json_encode('Mail Error: ' . $mail->ErrorInfo);
  echo "<script>
        alert({$errorMsg});
        window.history.back();
    </script>";
  exit();
}
