import uuid

from pydantic import BaseModel, Field


def _id() -> str:
    return str(uuid.uuid4())


U = "https://images.unsplash.com/"
Q = "?auto=format&fit=crop&w=1400&q=80"


class Banner(BaseModel):
    id: str = Field(default_factory=_id)
    title: str = Field(min_length=1, max_length=120)
    subtitle: str = Field("", max_length=240)
    image: str = Field("", max_length=1000)
    cta_label: str = Field("", max_length=40)
    cta_link: str = Field("", max_length=300)
    active: bool = True


class Testimonial(BaseModel):
    id: str = Field(default_factory=_id)
    name: str = Field(min_length=1, max_length=80)
    location: str = Field("", max_length=80)
    text: str = Field(min_length=1, max_length=600)
    rating: int = Field(5, ge=1, le=5)


class StoreSettings(BaseModel):
    store_name: str = "Kumar Medical Store"
    years_of_service: str = "40+"
    phones: list[str] = Field(default_factory=lambda: ["9305086164", "7376707650"])
    whatsapp: str = "9305086164"
    email: str = ""
    address: str = "140/1, Jawahar Nagar, Unnao, Uttar Pradesh, India"
    hours: str = "Monday to Sunday, 10:00 AM – 9:30 PM"
    gst: str = "09BROPJ5759B1ZG"
    drug_licenses: list[str] = Field(default_factory=lambda: ["UP35210000831", "UP35200000831"])
    pharmacist_name: str = "Ashutosh Jaiswal"
    pharmacist_qualification: str = "D Pharma, B.B.A, M.B.A"
    pharmacist_reg: str = "REG/260522/0006152"
    pharmacist_photo: str = "https://customer-assets-0z36b82j.emergentagent.net/job_kumar-pharmacy-3--2yih0xhk/artifacts/1fdc09423f3320fd_WhatsApp%20Image%202026-12-17%20at%207.10.59%20PM.jpeg"
    map_query: str = "GFVM+6F Unnao, Uttar Pradesh"
    hero_headline: str = "Your Trusted Healthcare Partner for Over 40 Years"
    hero_subheadline: str = "Quality Medicines, Healthcare Products and Surgical Supplies – All Under One Roof."
    hero_image: str = "https://customer-assets-0z36b82j.emergentagent.net/job_kumar-pharmacy-3--2yih0xhk/artifacts/1fdc09423f3320fd_WhatsApp%20Image%202026-12-17%20at%207.10.59%20PM.jpeg"
    notice: str = "Home delivery available across Unnao · Genuine medicines from licensed distributors · Prescription medicines dispensed only after pharmacist verification"
    delivery_areas: list[str] = Field(default_factory=lambda: [
        "Jawahar Nagar", "Civil Lines", "Awas Vikas", "Lok Nagar", "Shuklaganj", "Gadankhera", "Moti Nagar", "Kabir Bagh",
    ])
    banners: list[Banner] = Field(default_factory=lambda: [
        Banner(title="Free BP & Sugar check guidance", subtitle="Ask our pharmacist to help you choose the right BP monitor or glucometer.",
               image=U + "photo-1700832082200-af7deeb63d9b" + Q, cta_label="Shop Equipment", cta_link="/category/surgical-products"),
        Banner(title="Ayurvedic wellness, the trusted way", subtitle="Dabur, Himalaya, Baidyanath, Zandu and more — genuine stock.",
               image=U + "photo-1633509817627-5a29634475af" + Q, cta_label="Explore Ayurvedic", cta_link="/category/ayurvedic-medicines"),
    ])
    testimonials: list[Testimonial] = Field(default_factory=lambda: [
        Testimonial(name="Ramesh Gupta", location="Civil Lines, Unnao",
                    text="My family has trusted Kumar Medical Store for three generations. Medicines are always genuine and the staff explains every dose patiently."),
        Testimonial(name="Sunita Verma", location="Awas Vikas, Unnao",
                    text="I sent my mother's prescription on WhatsApp and the medicines were delivered home the same evening. Very reliable service."),
        Testimonial(name="Dr. Anil Kushwaha", location="Veterinary practitioner",
                    text="One of the few stores in Unnao with a dependable stock of veterinary medicines and feed supplements. Highly recommended."),
        Testimonial(name="Pooja Singh", location="Jawahar Nagar, Unnao",
                    text="Got my glucometer and strips here with a proper demo. Fair prices, GST bill and honest advice every time."),
    ])
