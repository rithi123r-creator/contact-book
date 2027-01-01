const form = document.getElementById("contactForm");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const addressInput = document.getElementById("address");
const editIdInput = document.getElementById("editId");
const contactList = document.getElementById("contactList");
const searchInput = document.getElementById("search");
const message = document.getElementById("message");
const emptyState = document.getElementById("emptyState");
const contactCount = document.getElementById("contactCount");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");

let contacts = JSON.parse(localStorage.getItem("contactBookContacts") || "[]");

function saveContacts() {
  localStorage.setItem("contactBookContacts", JSON.stringify(contacts));
}

function renderContacts() {
  const term = searchInput.value.trim().toLowerCase();
  const filtered = contacts.filter(contact =>
    contact.name.toLowerCase().includes(term) ||
    contact.phone.toLowerCase().includes(term)
  );

  contactList.replaceChildren();
  contactCount.textContent = contacts.length;
  emptyState.hidden = filtered.length > 0;
  emptyState.textContent = contacts.length === 0
    ? "No contacts yet. Add your first contact above."
    : "No matching contacts found.";

  filtered.forEach(contact => {
    const card = document.createElement("article");
    card.className = "contact-card";

    const top = document.createElement("div");
    top.className = "contact-top";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = contact.name;
    info.appendChild(title);

    [
      `Phone: ${contact.phone}`,
      contact.email ? `Email: ${contact.email}` : "",
      contact.address ? `Address: ${contact.address}` : ""
    ].filter(Boolean).forEach(line => {
      const p = document.createElement("p");
      p.textContent = line;
      info.appendChild(p);
    });

    const actions = document.createElement("div");
    actions.className = "actions";

    const editButton = document.createElement("button");
    editButton.className = "edit";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEdit(contact.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteContact(contact.id));

    actions.append(editButton, deleteButton);
    top.append(info, actions);
    card.appendChild(top);
    contactList.appendChild(card);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const contact = {
    id: editIdInput.value || String(Date.now()),
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim()
  };

  if (!contact.name || !contact.phone) {
    message.textContent = "Name and phone number are required.";
    return;
  }

  if (editIdInput.value) {
    contacts = contacts.map(item => item.id === contact.id ? contact : item);
    message.textContent = "Contact updated successfully.";
  } else {
    contacts.push(contact);
    message.textContent = "Contact added successfully.";
  }

  saveContacts();
  form.reset();
  editIdInput.value = "";
  formTitle.textContent = "Add a contact";
  saveBtn.textContent = "Add contact";
  cancelBtn.hidden = true;
  renderContacts();
});

function startEdit(id) {
  const contact = contacts.find(item => item.id === id);
  if (!contact) return;

  editIdInput.value = contact.id;
  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address;
  formTitle.textContent = "Update contact";
  saveBtn.textContent = "Save changes";
  cancelBtn.hidden = false;
  message.textContent = "Edit the details, then save your changes.";
  nameInput.focus();
}

function deleteContact(id) {
  const contact = contacts.find(item => item.id === id);
  if (!contact) return;

  if (!confirm(`Delete ${contact.name} from your contacts?`)) return;

  contacts = contacts.filter(item => item.id !== id);
  saveContacts();
  if (editIdInput.value === id) resetForm();
  renderContacts();
  message.textContent = "Contact deleted.";
}

function resetForm() {
  form.reset();
  editIdInput.value = "";
  formTitle.textContent = "Add a contact";
  saveBtn.textContent = "Add contact";
  cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderContacts);

renderContacts();
