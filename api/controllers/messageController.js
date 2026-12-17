const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Message = require("../models/Message");

/**
 *  @route   POST /api/messages
 *  @desc    Crear un mensaje de consulta
 *  @access  Público
 */
const createMessage = asyncHandler(async (req, res) => {
    const { nombre, correo, mensaje } = req.body;

    if (typeof nombre !== "string" || !nombre.trim()) {
        return res.status(400).json({ message: "El nombre es obligatorio." });
    }
    if (typeof correo !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
        return res.status(400).json({ message: "Ingresá un correo válido" });
    }
    if (typeof mensaje !== "string" || !mensaje.trim()) {
        return res.status(400).json({ message: "El mensaje es obligatorio" });
    }

    const nuevoMensaje = await Message.create({
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        mensaje: mensaje.trim(),
    });

    return res.status(201).json(nuevoMensaje);
});

/**
 *  @route   GET /api/messages
 *  @desc    Obtener los mensajes de consulta (más nuevos primero)
 *  @access  Privado (JWT)
 */
const getMessages = asyncHandler(async (req, res) => {
    const mensajes = await Message.find()
        .select("nombre correo mensaje estado createdAt")
        .sort({ createdAt: -1 });
    return res.status(200).json(mensajes);
});

/**
 *  @route   PATCH /api/messages/:id
 *  @desc    Actualizar el estado de una consulta
 *  @access  Privado (JWT)
 */
const updateMessageState = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "El ID de consulta no es válido." });
    }
    if (!["pendiente", "resuelta"].includes(estado)) {
        return res.status(400).json({ message: "El estado debe ser pendiente o resuelta." });
    }

    const consulta = await Message.findByIdAndUpdate(
        id,
        { $set: { estado } },
        { new: true, runValidators: true },
    );
    if (!consulta) {
        return res.status(404).json({ message: "Consulta no encontrada." });
    }
    return res.json(consulta);
});

module.exports = { createMessage, getMessages, updateMessageState };