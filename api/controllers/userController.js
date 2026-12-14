const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/**
 *  @route   POST /api/users/register
 *  @desc    Registrar un nuevo usuario
 *  @access  Pública
 */
const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    // Validación preventiva antes de persistir
    if (!username || typeof username !== "string" || username.trim() === "") {
        return res.status(400).json({ message: "El campo 'username' es obligatorio y no puede estar vacío" });
    }

    if (!email || typeof email !== "string" || email.trim() === "") {
        return res.status(400).json({ message: "El campo 'email' es obligatorio y no puede estar vacío" });
    }

    if (!password || typeof password !== "string" || password.trim() === "") {
        return res.status(400).json({ message: "El campo 'password' es obligatorio y no puede estar vacío" });
    }

    if (password.length < 8) {
        return res.status(400).json({ message: "La contraseña debe tener al menos 8 caracteres" });
    }

    const usernameLimpio = username.trim();
    const emailLimpio = email.trim().toLowerCase();

    // Verificamos si el usuario o email ya existen
    const existingUser = await User.findOne({ $or: [{ username: usernameLimpio }, { email: emailLimpio }] });
    if (existingUser) {
        return res.status(400).json({ message: "El nombre de usuario o email ya está en uso." });
    }

    // Hasheamos la contraseña y creamos el nuevo usuario con la contraseña hasheada
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const nuevoUsuario = await User.create({
        username: usernameLimpio,
        email: emailLimpio,
        password: hashedPassword,
        rol: "cliente",
    });

    // Respondemos al frontend (sin enviar la contraseña)
    res.status(201).json({
        _id: nuevoUsuario._id,
        username: nuevoUsuario.username,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol,
    });
});

/**
 *  @route   POST /api/users/login
 *  @desc    Iniciar sesión y generar token
 *  @access  Pública
 */
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Validación preventiva antes de consultar
    if (!email || typeof email !== "string" || email.trim() === "") {
        return res.status(400).json({ message: "El campo 'email' es obligatorio y no puede estar vacío" });
    }

    if (!password || typeof password !== "string" || password.trim() === "") {
        return res.status(400).json({ message: "El campo 'password' es obligatorio y no puede estar vacío" });
    }

    // Buscamos al usuario por su email
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
        return res.status(400).json({ message: "Credenciales inválidas" });
    }

    // Comparamos la contraseña enviada con la hasheada en la BD
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
        return res.status(401).json({ message: "Credenciales inválidas" });
    }

    // Si las credenciales son correctas, generamos el JWT
    const token = jwt.sign(
        { rol: user.rol },
        process.env.JWT_SECRET,
        { subject: user._id.toString(), expiresIn: "1h" },
    );

    // Respondemos con el token y datos del usuario (sin el password)
    res.status(200).json({
        token,
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            rol: user.rol,
        },
    });
});

module.exports = {
    registerUser,
    loginUser,
};
