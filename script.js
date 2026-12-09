document.getElementById('year').textContent = new Date().getFullYear();
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Project inquiry form: prepare a WhatsApp message for the visitor.
const projectForm = document.getElementById('project-form');
if (projectForm) {
  projectForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(projectForm);
    const message = [
      'Halo aksa_ AI Technologies, saya ingin konsultasi proyek.',
      '',
      'Nama: ' + formData.get('name'),
      'Usaha/Perusahaan: ' + (formData.get('business') || '-'),
      'Kebutuhan: ' + formData.get('type'),
      'Detail: ' + formData.get('detail')
    ].join('\n');
    const url = 'https://wa.me/6285715443471?text=' + encodeURIComponent(message);
    window.open(url, '_blank', 'noopener');
  });
}
