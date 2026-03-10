import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

export default NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "jsmith@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        // In a real application, you would connect to your database 
        // to validate the user's credentials.
        // For this example, we'll use a dummy user.
        if (credentials.email === "student@example.com" && credentials.password === "password") {
          return { id: "1", name: "Student", email: "student@example.com" }
        } else {
          return null
        }
      }
    })
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/auth/signin',
  }
})