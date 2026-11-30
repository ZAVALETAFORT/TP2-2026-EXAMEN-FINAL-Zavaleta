import Ticket from "../models/Ticket.js";

// Persiste primero; solo los tickets críticos avisan a la guardia.
export default async function create(data, dao, mail) {
  const ticket = await dao.save(new Ticket(data));
  if (ticket.prioridad === "CRITICA") {
    await mail.notify({ subject: "Ticket crítico", body: ticket.id + " - " + ticket.descripcion });
  }
  return ticket;
}
