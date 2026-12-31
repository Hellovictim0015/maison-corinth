// "Where do I get this value?" notes shown above each group on the API keys page.
const L = ({ to, children }) => <a href={'https://' + to} target="_blank" rel="noreferrer">{children || to}</a>;

export const GUIDE = {
  AI: [
    ['Which AI is used', [
      <>One key is enough: OpenAI or Claude.</>,
      <>If you save both, pick one in “Which AI writes the text”.</>,
      <>AI cover images need the OpenAI key, because Claude does not create images.</>,
    ]],
    ['Claude API key', [
      <>Sign in at <L to="platform.claude.com" />. A claude.ai subscription is a different thing.</>,
      <>Add credit under Billing.</>,
      <>Choose “API keys → Create key”, copy it at once and paste it below.</>,
    ]],
    ['OpenAI API key', [
      <>Sign in at <L to="platform.openai.com/api-keys" />. A ChatGPT subscription is a different thing.</>,
      <>Add a card and some credit under Billing. The key does not work without it.</>,
      <>Press “Create new secret key”, copy it at once (it is shown only once) and paste it below.</>,
    ]],
  ],
  Google: [
    ['OAuth Client ID and Client secret', [
      <>Create a project at <L to="console.cloud.google.com" />, then under “APIs &amp; Services → Library” enable “Google Search Console API” and “Google Analytics Data API”.</>,
      <>In “Google Auth Platform” (the OAuth consent screen) fill in the app name and email, choose “External”, then press “Publish app”. Left in Testing, the connection stops after 7 days.</>,
      <>Choose “Clients → Create client → Web application”, add the address shown on the SEO page under “Authorized redirect URIs”, and paste the Client ID and secret here. Then press “Connect Google” on the SEO page.</>,
    ]],
    ['Search Console property', [
      <>Open <L to="search.google.com/search-console" />, add your website and verify it.</>,
      <>Check the property list at the top left to see which type you have.</>,
      <>For a Domain property type <code>sc-domain:myhomideco.com</code>; for a URL prefix property type <code>https://myhomideco.com/</code>.</>,
    ]],
    ['Analytics property ID and measurement ID', [
      <>At <L to="analytics.google.com" /> create a property for the website, or open the one you have.</>,
      <>Property ID: the number at the top of “Admin → Property details”.</>,
      <>Measurement ID: the ID starting with <code>G-</code> in “Admin → Data streams → Web”. Saving it here adds tracking to the website.</>,
    ]],
    ['Places API key', [
      <>Turn on Billing for the same project at <L to="console.cloud.google.com" />.</>,
      <>Enable “Places API (New)” from the Library.</>,
      <>Create a key under “Credentials → Create credentials → API key”, restrict it to Places API (New) and paste it here. Each search may be charged.</>,
    ]],
  ],
  Email: [
    ['Sending with Gmail', [
      <>Turn on “2-Step Verification” in your Google account.</>,
      <>Create an “App password” at <L to="myaccount.google.com/apppasswords" />.</>,
      <>Host <code>smtp.gmail.com</code>, port <code>587</code>, user is your full Gmail address, password is the 16-letter app password.</>,
    ]],
    ['Sending from your own domain (for example Hostinger)', [
      <>Create a mailbox such as info@myhomideco.com under “Emails” in your hosting panel.</>,
      <>Find the SMTP host and port in its “Configuration settings” (Hostinger: <code>smtp.hostinger.com</code>, <code>465</code>).</>,
      <>User is the full email address, password is that mailbox’s password.</>,
    ]],
    ['Other fields (you fill these yourself)', [
      <>From email: the address the mail is sent from. From name: My homi Deco.</>,
      <>Postal address: the real business address, printed at the bottom of every email.</>,
      <>Emails per day: start with 20–30 so your mail is not treated as spam.</>,
    ]],
  ],
  Fast2SMS: [
    ['API key and Message ID', [
      <>Sign in at <L to="www.fast2sms.com" />, add money to the wallet and copy the key from “Dev API”.</>,
      <>WhatsApp: in the Fast2SMS WhatsApp section, get a template approved and copy its Message ID.</>,
      <>DLT SMS: register your Sender ID and template on a DLT portal, add them in “DLT Manager”, and copy the Message ID shown there.</>,
    ]],
  ],
  WhatsApp: [
    ['For Marketing (enter these on the Settings page)', [
      <>Create a Business app at <L to="developers.facebook.com/apps" />, add the WhatsApp product and register your business number.</>,
      <>Copy the Phone number ID from “WhatsApp → API Setup”. Make a permanent token under “Business settings → System users” with the <code>whatsapp_business_messaging</code> permission.</>,
      <>Create a Marketing template in “WhatsApp Manager → Message templates”. Once approved, type its name on the Marketing page.</>,
    ]],
  ],
};

export function Guide({ group }) {
  return (
    <details className="guide" open>
      <summary>Where do I get these values?</summary>
      {GUIDE[group]?.map(([title, steps]) => (
        <div key={title}><h4>{title}</h4><ol>{steps.map((step, i) => <li key={i}>{step}</li>)}</ol></div>
      ))}
    </details>
  );
}
