import { SignInButton, SignedIn, UserButton, SignedOut } from "@clerk/nextjs"
import Image from "next/image";
import Link from "next/link";
import { Button } from "./button";
import { LayoutDashboard, PenBox } from "lucide-react";
import { checkUser } from "@/lib/checkUser";

const Header = async () => {

  await checkUser();

  return (
    <div className="fixed top-0 w-full bg-white.80 backdrop-blur-md z-50 border-b">
      <nav className="contaienr mx-auto px-4 py-4 flex items-center justify-between ">

        <Link href="/">
          <Image src={"/logo.png"} alt="applogo" height={10} width={70} />
        </Link>

        <div className="flex items-center space-x-4">
          <SignedIn>
            <Link href={"/dashboard"}
            className="hover:text-blue-600 flex items-center gap-2"
            >
              <Button variant={"outline"} className={"cursor-pointer"} >
                <LayoutDashboard size={18} />
                <span className="hidden md:inline">Dashboard</span>
              </Button>
            </Link>

            <Link href={"/transaction/create"}            >
              <Button className={"flex items-center gap-2 cursor-pointer"}>
                <PenBox size={18} />
                <span className="hidden md:inline">Add Transaction</span>
              </Button>
            </Link>
          </SignedIn>

          <SignedOut>
              <SignInButton forceRedirectUrl="/dashboard">
                <Button variant={"outline"} className={"gradient gradient-title"}>Login</Button>
              </SignInButton>
          </SignedOut>

          <SignedIn>
          <UserButton
            appearance={{
              elements: {
                avatarBox: {
                  width: "35px",
                  height: "35px",
                },
              },
            }}
          />
          </SignedIn>
        </div>
      </nav>
    </div>

  )
}

export default Header;