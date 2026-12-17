const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: [true, "El nombre es obligatorio"],
            trim: true,
            minlength: 8,
            maxlength: 100,
        },
        correo: {
            type: String,
            required: [true, "El correo es obligatorio"],
            trim: true,
            lowercase: true,
            maxlength: 254,
            match: [/^\S+@\S+\.\S+$/, "Ingresá un correo válido."],
        },
        mensaje: {
            type: String,
            required: [true, "El mensaje es obligatorio"],
            trim: true,
            minlength: 15,
            maxlength: 5000,
        },
        estado: {
            type: String,
            enum: ["pendiente", "resuelta"],
            default: "pendiente",
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

module.exports = mongoose.model("Message", messageSchema);