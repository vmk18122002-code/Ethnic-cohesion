// Creates the PublicHelp LK feedback form in your Google account.
// Paste into https://script.google.com, then run createFeedbackForm once.
const APP_LINK = 'https://publichelp-lk.web.app';

function createFeedbackForm() {
  const form = FormApp.create('PublicHelp LK – Passport feedback / பாஸ்போர்ட் கருத்து / ගමන් බලපත්‍ර ප්‍රතිචාර', true);
  form.setDescription(
    'Tell us what you missed when getting a Sri Lankan passport, then check whether our free website would have helped. About 5 minutes.\n\n' +
    'தமிழ்: இலங்கை பாஸ்போர்ட் எடுத்தபோது நீங்கள் தவறவிட்டதைச் சொல்லுங்கள். பிறகு எங்கள் இலவச இணையதளம் உதவியிருக்குமா என்று பாருங்கள்.\n\n' +
    'සිංහල: ශ්‍රී ලංකා ගමන් බලපත්‍රය ලබාගැනීමේදී ඔබට මඟ හැරුණු දේ කියන්න. ඉන්පසු අපගේ නොමිලේ වෙබ් අඩවිය උදව් වනු ඇත්දැයි බලන්න.\n\n' +
    'This is NOT a government website. Please do NOT enter passport or NIC numbers. You can answer in any language.'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setConfirmationMessage('Thank you! / நன்றி! / ස්තූතියි!');

  form.addMultipleChoiceItem()
    .setTitle('1. What was your most recent passport task? / கடைசியாக என்ன பாஸ்போர்ட் வேலை செய்தீர்கள்? / ඔබ අවසන් වරට කළ ගමන් බලපත්‍ර කටයුත්ත කුමක්ද?')
    .setChoiceValues([
      'New / புதியது / අලුත්',
      'Renewal / புதுப்பித்தல் / අලුත් කිරීම',
      "Child's passport / பிள்ளையின் பாஸ்போர்ட் / දරුවාගේ ගමන් බලපත්‍රය",
      'Lost passport / தொலைந்தது / නැති වූ',
      'Applied from abroad / வெளிநாட்டிலிருந்து / විදේශයක සිට'
    ]).showOtherOption(true).setRequired(true);

  form.addCheckboxItem()
    .setTitle('2. What did you miss or not know? / எதைத் தவறவிட்டீர்கள் அல்லது தெரியாமல் இருந்தீர்கள்? / ඔබට මඟ හැරුණේ හෝ නොදැන සිටියේ මොනවාද?')
    .setHelpText('Choose all that apply / பொருந்துபவை அனைத்தையும் தெரிவுசெய்க / අදාළ සියල්ල තෝරන්න')
    .setChoiceValues([
      'A document / ஆவணம் / ලේඛනයක්',
      'The fee / கட்டணம் / ගාස්තුව',
      'Photo rules / புகைப்பட விதிகள் / ඡායාරූප නීති',
      'The form / படிவம் / අයදුම්පත',
      'Office or opening hours / அலுவலகம் அல்லது நேரம் / කාර්යාලය හෝ වේලාව',
      'Nothing / எதுவும் இல்லை / කිසිවක් නැත'
    ]).showOtherOption(true).setRequired(true);

  form.addCheckboxItem()
    .setTitle('3. What happened because of that? / அதனால் என்ன ஆனது? / ඒ නිසා සිදු වූයේ කුමක්ද?')
    .setChoiceValues([
      'Had to go again / மீண்டும் செல்ல வேண்டியிருந்தது / නැවත යාමට සිදු විය',
      'Spent extra money / கூடுதல் பணம் செலவானது / අමතර මුදල් වැය විය',
      'It was delayed / தாமதமானது / ප්‍රමාද විය',
      'No problem / பிரச்சினை இல்லை / ගැටලුවක් නැත'
    ]).showOtherOption(true).setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('4. How long did you spend finding the right information? / சரியான தகவலைப் பெற எவ்வளவு நேரம் செலவழித்தீர்கள்? / නිවැරදි තොරතුරු සෙවීමට කොපමණ කාලයක් ගත වූවාද?')
    .setChoiceValues([
      'Under 30 minutes / 30 நிமிடத்திற்குக் குறைவு / විනාඩි 30ට අඩු',
      'A few hours / சில மணி நேரம் / පැය කිහිපයක්',
      'About a day / சுமார் ஒரு நாள் / දිනක් පමණ',
      'Several days / பல நாட்கள் / දින කිහිපයක්',
      "Don't remember / நினைவில்லை / මතක නැත"
    ]).setRequired(true);

  form.addPageBreakItem()
    .setTitle('Now try the website / இப்போது இணையதளத்தைப் பாருங்கள் / දැන් වෙබ් අඩවිය බලන්න')
    .setHelpText(
      'Open ' + APP_LINK + ' and look for the thing you missed. If you missed nothing, look for the documents for your passport task. Then come back here.\n\n' +
      'நீங்கள் தவறவிட்ட தகவலை அங்கே தேடுங்கள். எதையும் தவறவிடவில்லை என்றால், உங்கள் பாஸ்போர்ட் வேலைக்கான ஆவணங்களைத் தேடுங்கள். பிறகு இங்கே திரும்பி வாருங்கள்.\n\n' +
      'ඔබට මඟ හැරුණු තොරතුර එහි සොයන්න. කිසිවක් මඟ හැරුණේ නැත්නම්, ඔබේ කටයුත්තට අවශ්‍ය ලේඛන සොයන්න. ඉන්පසු මෙහි ආපසු එන්න.'
    );

  form.addMultipleChoiceItem()
    .setTitle('5. Was it on our website? / அது எங்கள் இணையதளத்தில் இருந்ததா? / එය අපගේ වෙබ් අඩවියේ තිබුණාද?')
    .setChoiceValues([
      'Yes / ஆம் / ඔව්',
      'Partly / ஓரளவு / තරමක්',
      'No, it is missing / இல்லை / නැත',
      'I could not find my way around / கண்டுபிடிக்க முடியவில்லை / සොයාගත නොහැකි විය'
    ]).setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('6. How long did it take to find? / கண்டுபிடிக்க எவ்வளவு நேரம் ஆனது? / සොයාගැනීමට කොපමණ වේලාවක් ගත වූවාද?')
    .setChoiceValues([
      'Under 1 minute / 1 நிமிடத்திற்குக் குறைவு / විනාඩි 1ට අඩු',
      '1–3 minutes / 1–3 நிமிடங்கள் / විනාඩි 1–3',
      'Over 3 minutes / 3 நிமிடத்திற்கு மேல் / විනාඩි 3ට වැඩි',
      'Did not find it / கிடைக்கவில்லை / හමු වූයේ නැත'
    ]).setRequired(true);

  form.addScaleItem()
    .setTitle('7. How good is the website for you? / இணையதளம் உங்களுக்கு எப்படி இருக்கிறது? / වෙබ් අඩවිය ඔබට කෙසේද?')
    .setBounds(1, 5).setLabels('Poor', 'Very good').setRequired(true);

  form.addParagraphTextItem()
    .setTitle('What should we change or add? / எதை மாற்ற அல்லது சேர்க்க வேண்டும்? / වෙනස් කළ යුතු හෝ එක් කළ යුතු දේ මොනවාද?');

  Logger.log('SHARE this link: ' + form.getPublishedUrl());
  Logger.log('EDIT form / see responses: ' + form.getEditUrl());
}
