import { PageHero } from "@/components/site/Section";
import { useSettings } from "@/lib/queries";
import { useSeo } from "@/lib/seo";
import { prettyPhone } from "@/lib/constants";

type Kind = "privacy" | "terms";

export default function Legal({ kind }: { kind: Kind }) {
  const s = useSettings();
  const isPrivacy = kind === "privacy";
  useSeo({
    title: isPrivacy ? "Privacy Policy" : "Terms and Conditions",
    description: isPrivacy ? "How Kumar Medical Store, Unnao collects, uses and protects your personal information." : "Terms and conditions for using the Kumar Medical Store website, enquiries, WhatsApp ordering and home delivery.",
  });

  const contact = `${s.store_name}, ${s.address}. Phone: ${s.phones.map(prettyPhone).join(", ")}.`;

  const sections: [string, string[]][] = isPrivacy
    ? [
        ["Information we collect", ["When you submit an enquiry, contact form, delivery request or WhatsApp order, we collect your name, mobile number and, where provided, your address, email and message.", "Product lists you add to your enquiry cart are stored only in your own browser until you send them."]],
        ["How we use it", ["To respond to your enquiry, confirm availability and price, arrange home delivery, and verify prescriptions where required by law.", "We do not sell, rent or share your personal information with third parties for marketing."]],
        ["Prescriptions & health information", ["Prescriptions you share on WhatsApp are used solely by our registered pharmacist for verification and dispensing, and are treated as confidential."]],
        ["WhatsApp", ["When you choose to order on WhatsApp, your message is sent through WhatsApp's own service and is subject to WhatsApp's privacy policy."]],
        ["Data security & retention", ["Enquiry records are stored securely and are accessible only to authorised store staff. We retain them only as long as needed to serve you and to meet legal obligations."]],
        ["Your rights", [`You may ask us to correct or delete your enquiry information at any time by contacting us: ${contact}`]],
      ]
    : [
        ["About this website", [`This website is operated by ${s.store_name}, a licensed pharmacy (Drug Licence ${s.drug_licenses.join(", ")}, GSTIN ${s.gst}). It provides product information and lets you send enquiries; it is not an online checkout.`]],
        ["Prescription medicines", ["Prescription (Rx / Schedule H, H1, X) medicines are not sold online. They are supplied only against a valid prescription from a registered medical practitioner, after verification by our registered pharmacist, in compliance with the Drugs and Cosmetics Act, 1940 and Rules, 1945.", "We may decline any order where a prescription is missing, unclear or invalid."]],
        ["Enquiries, prices & availability", ["Prices shown are MRP for reference. Final price, availability and delivery time are confirmed by our staff before any sale. Product images are indicative and packaging may vary."]],
        ["Home delivery", ["Home delivery is offered within Unnao subject to availability, location and timing. Payment is collected on delivery by cash or UPI unless agreed otherwise."]],
        ["Medical information", ["Product information on this website is for general awareness only and is not a substitute for professional medical advice. Always consult your doctor or pharmacist."]],
        ["Returns", ["For safety reasons, medicines once sold cannot be returned except where the product is damaged, expired or incorrectly supplied, which must be reported at the time of delivery."]],
        ["Contact", [contact]],
      ];

  return (
    <>
      <PageHero eyebrow="Legal" title={isPrivacy ? "Privacy Policy" : "Terms and Conditions"} subtitle={`Applies to the website and services of ${s.store_name}, Unnao.`} />
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6" data-testid={`legal-${kind}`}>
        {sections.map(([h, ps]) => (
          <section key={h} className="mb-8">
            <h2 className="font-heading text-xl font-bold text-navy">{h}</h2>
            {ps.map((p) => <p key={p} className="mt-3 leading-relaxed text-slate-600">{p}</p>)}
          </section>
        ))}
      </article>
    </>
  );
}
