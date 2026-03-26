import { NextRequest, NextResponse } from "next/server";
import type { ContactBulkItemJson } from "@cvent/sdk/models/components";
import { cventSDK, ensureCventSdkConfig, getCventErrorDetails } from "@/lib/cvent/cventSdk";
import type { Contact, ContactCreateInput } from "@/lib/types/cvent";

function getCreatedContact(item: ContactBulkItemJson | undefined, input: ContactCreateInput): Contact | undefined {
  const data = item?.data;

  if (!(data && typeof data === "object" && "id" in data && typeof data.id === "string")) {
    return undefined;
  }

  return {
    id: data.id,
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    phone: input.phone,
    company: input.company,
    createdAt: new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ContactCreateInput>;

    if (!body.firstName || !body.lastName || !body.email) {
      return NextResponse.json({ error: "Missing required contact fields." }, { status: 400 });
    }

    ensureCventSdkConfig();

    const result = await cventSDK.contacts.createContacts({
      requestBody: [
        {
          firstName: body.firstName,
          lastName: body.lastName,
          email: body.email,
          ...(body.company ? { company: body.company } : {}),
          ...(body.phone ? { workPhone: body.phone } : {}),
        },
      ],
    });

    const contact = getCreatedContact(result[0], {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      company: body.company,
    });

    if (!contact) {
      return NextResponse.json(
        {
          error: "Failed to create contact in Cvent.",
          cventError: result[0]?.data ?? result[0],
          cventStatus: result[0]?.status,
        },
        { status: result[0]?.status ?? 502 },
      );
    }

    return NextResponse.json({ data: contact }, { status: 201 });
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to create contact in Cvent.");

    return NextResponse.json(
      {
        error: "Failed to create contact in Cvent.",
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}

