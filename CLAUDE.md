# Headloaders website

Website for Headloaders Media Productions, a branding and digital marketing agency.

- Build only the sections the owner asks for. Approved so far: the site nav (a bar that condenses into a small see-through pill on scroll, with an orange marker on the current section; no login or sign-up buttons), hero, Our USP, Why Us, Our Work (twist scroll gallery of eight client product shots in `assets/images/work`), Brands We’ve Worked With (logo marquee; white logo cutouts in `assets/images/brands`), Let’s Talk (contact form with the cartoon character in `assets/images/contact` and a “Let’s talk!” speech bubble redrawn in Montserrat; the form sends through Web3Forms, using the access key in `js/form-config.js`, and falls back to the visitor’s email app without a key), and the footer (logo, approved contact facts and areas).
- Plain HTML, CSS and JavaScript with no build step: `index.html`, `css/tokens.css` (the only file with hex codes), `css/styles.css`, `js/hero-scroll.js` (hero scroll animation, drawn from the images in `assets/images/hero-camera`), `js/hero-orbit.js` (the camera, plus the lens, film strip and mic in `assets/images/hero-objects`, circling the centred opening headline), `js/page-scroll.js` (weighted wheel scrolling after the hero), `js/site-nav.js` (site nav: condensing, section marker and phone menu), `js/usp-scroll.js` (Our USP scroll animation), `js/why-scroll.js` (Why Us lens opening), `js/work-scroll.js` (Our Work twist gallery), `js/brands-scroll.js` (logo marquee and letterbox opening) and `js/form-config.js` (Web3Forms access key), `js/contact.js` (enquiry form and its entrance). GSAP and ScrollTrigger are hosted in `js/vendor`.
- All design, code and copy must follow the brand rules below. Run the checklist in section 9 before calling any page finished.
- If a request conflicts with a [PDF] rule, say which rule and ask before going ahead.

@BRAND_RULES.md
