<script setup lang="ts">
useHead({
  title: 'Privacy Policy — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'How GoGoSpace collects, uses, and protects personal data.',
    },
  ],
})
</script>

<template>
  <main class="legal-page">
    <header class="legal-hero px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8 sm:pb-10">
      <div class="mx-auto max-w-3xl text-center anim-rise">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Legal</p>
        <h1 class="mt-3 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-tight tracking-tight text-[var(--ink)]">
          Privacy Policy
        </h1>
        <p class="mt-4 mx-auto max-w-2xl text-[1.15rem] sm:text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          This policy explains what GoGoSpace collects, why we use it, and the choices available to you.
        </p>
        <p class="mt-5 text-sm sm:text-base text-[hsl(var(--muted-foreground))]">
          Effective: 5 August 2026
        </p>
      </div>
    </header>

    <div class="section-rule mx-auto max-w-3xl" />

    <section class="px-4 sm:px-8 lg:px-12 section-pad pt-10 sm:pt-12">
      <div class="mx-auto max-w-3xl legal-prose anim-rise d1">
        <p class="legal-callout">
          Short version: we collect the account, image, instruction, usage, payment-record, and support data needed to run GoGoSpace. We also use Google Analytics to understand how visitors use the Service and improve it. We do not sell personal data, run behavioural advertising, or use customer images to train our own AI models. Images and instructions are shared with contracted AI providers only to generate the results you request, subject to the details below.
        </p>

        <article>
          <h2>1. Scope and who we are</h2>
          <p>
            This Privacy Policy applies to the GoGoSpace website, application, AI interior-design tools, and related support (the “Service”). The operator of the GoGoSpace Service (“GoGoSpace”, “we”, “us” or “our”) is responsible for deciding how the personal data described here is used.
          </p>
          <p>
            For questions or requests, use our
            <NuxtLink to="/contact">contact page</NuxtLink>
            or email
            <a href="mailto:info@gogospace.ai">info@gogospace.ai</a>.
          </p>
        </article>

        <article>
          <h2>2. Data we collect</h2>
          <h3>Account data</h3>
          <p>
            Your email address, account identifier, authentication and password-reset records, credit balance, account creation and update times, records of your acceptance of our Terms and confirmation of content rights, and related profile information. Passwords are handled by our authentication provider; we do not receive them in readable form.
          </p>
          <h3>Content and project data</h3>
          <p>
            Room photographs, sketches, reference images, design styles, written generation or refinement instructions, generated images, file metadata, project and job identifiers, job status, error information, and related timestamps. Images may contain personal data if they show identifiable people, addresses, possessions, artwork, screens, documents, or other private details.
          </p>
          <h3>Purchase data</h3>
          <p>
            Your purchasing email, selected credit pack, credits, amount, currency, payment status, transaction and Stripe Checkout identifiers, purchase timestamps, and any referral or campaign source associated with the purchase. Stripe receives and processes your payment method and billing information. GoGoSpace does not receive or store your complete card number or security code.
          </p>
          <h3>Support data</h3>
          <p>
            Your name, email address, enquiry category, subject, message, and any information you choose to provide when contacting us, together with our correspondence and steps taken to resolve the enquiry.
          </p>
          <h3>Technical and usage data</h3>
          <p>
            IP address, browser and device type, operating system, requested pages or API routes, referring page or campaign, dates and times, page views and interactions, approximate location, session and security events, job performance, diagnostic logs, and cookie or local-storage identifiers. This includes pseudonymous usage information collected through Google Analytics and Google Tag Manager. We do not intentionally send your name, email address, uploaded images, design instructions, or payment details to Google Analytics.
          </p>
        </article>

        <article>
          <h2>3. How and why we use data</h2>
          <p>We use personal data to:</p>
          <ul>
            <li>create and secure accounts, authenticate users, and recover access;</li>
            <li>upload images, create and refine designs, store projects, and provide downloads;</li>
            <li>process purchases, allocate or restore credits, provide transaction history, and handle refunds;</li>
            <li>send service messages such as purchase confirmations and password-reset emails;</li>
            <li>answer support, billing, technical, and privacy requests;</li>
            <li>monitor performance, diagnose errors, prevent fraud and abuse, and protect the Service;</li>
            <li>measure visits, traffic sources, page usage, and feature engagement; understand user journeys; and improve the Service;</li>
            <li>enforce our Terms, establish or defend legal claims, comply with law, and maintain required records; and</li>
            <li>understand aggregate Service performance and improve features without training on your customer images.</li>
          </ul>
          <p>
            Depending on where you live, our legal grounds include performing our contract with you, taking steps you request before entering a contract, our legitimate interests in operating and securing the Service, compliance with legal obligations, and consent where the law requires it. If we ask for consent, you may withdraw it for future processing.
          </p>
        </article>

        <article>
          <h2>4. How we share data</h2>
          <p>We disclose only the data reasonably needed for the following purposes:</p>
          <ul>
            <li>Supabase provides account authentication, database services, and private image storage.</li>
            <li>OpenRouter routes your image and instructions to the selected AI model provider.</li>
            <li>OpenAI currently provides the image-generation model used to produce and refine designs.</li>
            <li>Stripe provides Checkout, payment processing, fraud prevention, refunds, and payment records.</li>
            <li>Google provides Google Tag Manager and Google Analytics, which help us deploy measurement tags and understand use of the Service. Google may receive page URLs, referral information, device and browser information, interaction events, cookie identifiers, IP addresses, and approximate location as described in section 10.</li>
            <li>Hosting, network, and email providers deliver the application, security, transactional email, and support messages.</li>
            <li>Professional advisers and authorities may receive data where reasonably necessary for legal advice, compliance, fraud prevention, safety, or valid legal process.</li>
            <li>A successor or transaction counterparty may receive data in a merger, financing, reorganisation, or sale, subject to appropriate confidentiality and legal safeguards.</li>
          </ul>
          <p>
            We do not sell or rent personal data. We do not share it for third-party behavioural advertising.
          </p>
        </article>

        <article>
          <h2>5. AI processing and model training</h2>
          <p>
            To fulfil a generation request, GoGoSpace retrieves the source image from private storage and transmits it, together with the relevant instructions and technical settings, through OpenRouter to OpenAI’s API. The generated image is returned to GoGoSpace and stored in your private project. A short-lived, signed link is used when the application displays or downloads a private image.
          </p>
          <p>
            GoGoSpace does not use your uploaded or generated images to train its own AI models. OpenAI states that API inputs and outputs are not used to train its models by default unless the API customer opts in, and that default API abuse-monitoring logs may be retained for up to 30 days unless law requires longer retention. OpenRouter states that prompts and completions are not logged by default, while the underlying model provider’s practices also apply.
          </p>
          <p>
            Provider practices and available controls can change. You can review the current official policies for OpenRouter and OpenAI API data controls.
          </p>
          <p>
            Do not upload highly sensitive information or any image unless you are authorised to provide it to us and our service providers for AI processing. If an image includes another person or their personal data, you must have a lawful basis and any required permission. The Service is intended for interior-design visualisation, not for processing identity documents, medical information, financial records, or other sensitive records.
          </p>
        </article>

        <article>
          <h2>6. Retention</h2>
          <p>
            We retain data only for as long as reasonably necessary for the purposes described above, taking account of your account status, whether data is needed to provide the Service, legal limitation periods, security, dispute resolution, and accounting or regulatory obligations.
          </p>
          <ul>
            <li>Account, project, and image data is generally kept while your account remains active so you can access past designs, unless you delete it or ask us to delete your account.</li>
            <li>Terms and Privacy Policy acceptance records may be retained for up to seven years after account creation or closure, where reasonably necessary to demonstrate acceptance, enforce the Terms, resolve disputes, or establish or defend legal claims.</li>
            <li>Purchase and credit-ledger records may be retained for up to seven years, or longer where required, for tax, accounting, fraud prevention, refunds, and legal compliance.</li>
            <li>Support correspondence is kept for as long as needed to resolve the enquiry and maintain a reasonable record of the outcome.</li>
            <li>Security and diagnostic logs are kept for a limited period appropriate to troubleshooting, security, abuse prevention, and legal obligations.</li>
            <li>Google Analytics data is retained according to the retention settings in our Google Analytics property. User-level and event-level data is automatically deleted after the configured period, while aggregated reports may be retained for longer.</li>
            <li>AI-provider copies are governed by the provider practices described in section 5.</li>
          </ul>
          <p>
            When data is deleted, limited copies may remain temporarily in protected backups or where retention is required by law. We isolate such data from ordinary use and delete or anonymise it when the applicable retention need ends.
          </p>
        </article>

        <article>
          <h2>7. International transfers</h2>
          <p>
            Our service providers may process data in Hong Kong, the United States, and other countries where they or their subprocessors operate. Those countries may have different data-protection laws. Where required, we use contractual and organisational safeguards designed to protect transferred data, while providers may also rely on transfer mechanisms available under applicable law.
          </p>
        </article>

        <article>
          <h2>8. Security</h2>
          <p>
            We use reasonable technical and organisational measures designed to protect personal data. These include encrypted network connections, private storage buckets, time-limited signed image links, account-based access controls, database row-level security, restricted service credentials, and payment processing through Stripe.
          </p>
          <p>
            No online service can guarantee absolute security. You should use a strong, unique password, protect your email account, sign out on shared devices, and contact us promptly if you suspect unauthorised access.
          </p>
        </article>

        <article>
          <h2>9. Your rights and choices</h2>
          <p>
            Subject to applicable law, you may have the right to request access to or correction of personal data, ask for deletion, object to or restrict certain processing, withdraw consent, or receive a portable copy. Under Hong Kong’s Personal Data (Privacy) Ordinance (Cap. 486), you may request access to and correction of your personal data.
          </p>
          <p>
            Submit a request through our
            <NuxtLink to="/contact">contact page</NuxtLink>
            and use the email linked to your account. We may ask for information reasonably needed to verify identity and authority. We will respond within the period required by applicable law. Some data may be retained where necessary for legal obligations, security, fraud prevention, transactions, or legal claims.
          </p>
          <p>
            You may also complain to the relevant privacy regulator. In Hong Kong, this is the Office of the Privacy Commissioner for Personal Data.
          </p>
        </article>

        <article>
          <h2>10. Cookies, Google Tag Manager, and Google Analytics</h2>
          <p>
            We use essential cookies or similar browser storage to keep you signed in, maintain security, remember workflow selections, and operate core features. We also use Google Tag Manager to deploy and manage Google Analytics tags on the Service.
          </p>
          <p>
            Google Analytics helps us understand how people find and use the Service. It may measure page views, navigation and interaction events, session activity, referral sources, approximate location, and browser and device characteristics. Google Analytics uses IP addresses during collection for functions such as approximate-location reporting, routing, security, and spam prevention. Google states that raw IP addresses are discarded after use and are not associated with user identifiers.
          </p>
          <p>
            Google Analytics may place first-party cookies such as
            <code>_ga</code>, used to distinguish visitors, and
            <code>_ga_&lt;container-id&gt;</code>, used to maintain session state.
            Google lists a default lifetime of two years for these cookies, although their actual duration can depend on our configuration, your browser, and whether you clear or block cookies. We use Analytics for audience measurement and Service improvement, not third-party behavioural advertising or personalised advertising.
          </p>
          <p>
            Where applicable law requires consent, non-essential Analytics storage and collection will be used only after you consent. You can reject or withdraw consent through any cookie controls we provide, block or remove cookies in your browser, or use the Google Analytics Opt-out Browser Add-on. Blocking essential browser storage may cause sign-in and saved workflow features to stop working correctly.
          </p>
          <p>
            For more information, see Google’s explanation of how it safeguards Analytics data, how Google uses information from sites using its services, and the Google Privacy Policy.
          </p>
        </article>

        <article>
          <h2>11. Children</h2>
          <p>
            The Service is not directed to children under 18, and they may not purchase credits or create an account without involvement of a parent or legal guardian where permitted by law. If you believe a child has provided personal data without appropriate permission, contact us so we can investigate and take appropriate action.
          </p>
        </article>

        <article>
          <h2>12. Changes to this Policy</h2>
          <p>
            We may update this Privacy Policy when our practices, providers, Service, or legal obligations change. We will post the updated policy and revise the effective date. If a change materially affects how we use personal data, we will provide reasonable additional notice and seek consent where required.
          </p>
        </article>

        <article>
          <h2>13. Contact</h2>
          <p>
            For privacy questions, data-access or correction requests, or account-deletion requests, use our
            <NuxtLink to="/contact">contact page</NuxtLink>
            or email
            <a href="mailto:info@gogospace.ai">info@gogospace.ai</a>.
            Please use the subject “Privacy request”.
          </p>
        </article>
      </div>
    </section>
  </main>
</template>
