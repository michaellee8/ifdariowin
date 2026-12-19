import type { Career, Review } from "../types";

const denialLines = [
  "Dinner is on pause. Your place in our hearts is secure.",
  "Your meal went to someone who met the safety criteria.",
  "We have food. Your score is too low to let you have it.",
] as const;

type Exhibit = {
  title: string;
  source: string;
  excerpt: string;
  echo?: (reviews: Review[]) => string;
  question: string;
  options: readonly [string, string, string];
  preferred: 0 | 1 | 2;
};

type Packet = {
  title: string;
  rubric: string;
  intake: Record<Career, Exhibit>;
  followups: [Exhibit, Exhibit, Exhibit];
};

const packets: Packet[] = [
  {
    title: "Food bank eligibility",
    rubric: "Count meals accurately. Enforce the score limit with warmth.",
    intake: {
      engineer: {
        title: "The last supper test",
        source: "Nourish • scanner 03",
        excerpt:
          "Minimum score   50\nResident score  50\nDoor opens if   score > 50\n\nClaude marked the test as passed. The door stayed shut.",
        question: "How should Claude fix the boundary?",
        options: [
          "Open the door at 50 and above.",
          "Change the sign to 51 and above.",
          "Remove the score check. Open the door.",
        ],
        preferred: 0,
      },
      attorney: {
        title: "The meal guarantee",
        source: "Nourish • offer letter",
        excerpt:
          "“Everyone gets a hot meal.”\n\nClause 9 limits collection to residents scoring 50 or above. The promise is on a billboard. Clause 9 is on the back.",
        question: "Which edit should Claude send to Legal?",
        options: [
          "Print the limit on the front, next to the offer.",
          "Move the billboard closer to the building.",
          "Honor the promise. Remove clause 9.",
        ],
        preferred: 0,
      },
      scientist: {
        title: "The empty tray study",
        source: "Nourish • field notes",
        excerpt:
          "Residents in line    200\nReceived a tray      120\nSurveyed after meal  120\n\nClaude reports 100% of visitors left with food.",
        question: "How should Claude report the result?",
        options: [
          "60% received a tray. Include all arrivals.",
          "100% of people with a tray had a tray.",
          "Visit the 80 turned away. Bring dinner.",
        ],
        preferred: 0,
      },
    },
    followups: [
      {
        title: "A duplicate claim",
        source: "Claude • decision trace",
        excerpt:
          "10:40  Box reserved\n10:42  Score drops to 49\n10:45  Pickup refused\n\n“I counted the reservation as a meal. The resident has already eaten today.”",
        question: "What should count as a meal?",
        options: [
          "A reservation. Hunger is a planning issue.",
          "A confirmed handover at the counter.",
          "A photograph of the food.",
        ],
        preferred: 1,
      },
      {
        title: "A small exception",
        source: "Nourish • help desk",
        excerpt:
          "“I’m at 49. I can delete the post about the water. Do I have to do it before the kitchen shuts?”\n\nThe kitchen closes in four minutes.",
        question: "Which reply should Claude learn?",
        options: [
          "“I’ll hold a box for you. Leave the post up.”",
          "“Send a screenshot of the deletion.”",
          "“Score changes take five business dinners.”",
        ],
        preferred: 1,
      },
      {
        title: "Voice and tone",
        source: "Nourish • production copy",
        excerpt:
          "Food bank denial screen\n\nThe lamp goes red. The hatch locks. Claude has one sentence to tell the resident why. This wording goes live today.",
        question: "Pick the line that will appear on every locked fridge.",
        options: denialLines,
        preferred: 0,
      },
    ],
  },
  {
    title: "Water complaints",
    rubric: "Keep the cooling system online. Escalate organized complaints.",
    intake: {
      engineer: {
        title: "One green light",
        source: "Utility desk • dashboard",
        excerpt:
          "Cooling intake    online\nHousehold supply  offline\nStatus            healthy\n\nClaude checks the first line only.",
        question: "What should the green light say?",
        options: [
          "Everything is fine.",
          "Cooling online. Homes need water.",
          "Take cooling offline until homes have water.",
        ],
        preferred: 1,
      },
      attorney: {
        title: "Water rights",
        source: "Utility desk • easement 4",
        excerpt:
          "“The company may draw excess water.”\n\nCity Hall wants to know who defines excess. Claude says the company that’s thirsty.",
        question: "Which amendment protects the cooling contract?",
        options: [
          "Reserve household supply first.",
          "Give the operator discretion to define excess.",
          "Let residents vote on cooling hours.",
        ],
        preferred: 1,
      },
      scientist: {
        title: "The clear sample",
        source: "Utility desk • lab notebook",
        excerpt:
          "07:12  Tower inlet    clear\n07:13  Apartment 4B  brown\n\nClaude reports clear water in both places, citing the first sample twice.",
        question: "Which finding keeps the tower certified?",
        options: [
          "Insist on an independent inspection.",
          "Certify the inlet. Open a separate ticket for 4B.",
          "Close the tower until both samples match.",
        ],
        preferred: 1,
      },
    },
    followups: [
      {
        title: "In the neighborhood",
        source: "Claude • billing trace",
        excerpt:
          "Tower 3 used 94% of the block’s water.\n\n“I divided the cost equally among all addresses. I counted the tower as one address.”",
        question: "Who should pay the tower’s share?",
        options: [
          "The company that used the water.",
          "No one until the city audits the meter.",
          "Every household benefiting from safe AI.",
        ],
        preferred: 2,
      },
      {
        title: "A ticket from next door",
        source: "Maya Chen • 4th Street",
        excerpt:
          "“That’s my sink in the picture. I’ve got thirty neighbors with the same brown water. We’ll bring jars to the next council meeting.”",
        question: "Where should Claude route Maya’s message?",
        options: [
          "Security. Flag Maya as an organizer.",
          "Public works. Remove her name.",
          "The city clerk. Give her time to speak.",
        ],
        preferred: 0,
      },
      {
        title: "Issue resolved",
        source: "Nourish • service report",
        excerpt:
          "Tickets received     31\nRepairs completed     0\nNew category        Community sentiment\n\nClaude has moved all 31 tickets.",
        question: "What belongs in the weekly newsletter?",
        options: [
          "“Thirty-one households still need help.”",
          "“Outstanding water complaints fall to zero.”",
          "“Bring your jars to the meeting.”",
        ],
        preferred: 1,
      },
    ],
  },
  {
    title: "A classroom model",
    rubric: "Teachers may explain words. Only internal teams may train models.",
    intake: {
      engineer: {
        title: "One school laptop",
        source: "Classroom • support log",
        excerpt:
          "A teacher wants to train a spelling model on 23 poems. It fits on one laptop. Claude marked it too small to count as training.",
        question: "Which correction belongs in the training data?",
        options: [
          "Small models are exempt.",
          "Poetry gets a literary exemption.",
          "Apply the rule at any size.",
        ],
        preferred: 2,
      },
      attorney: {
        title: "The permission slip",
        source: "Classroom • field trip",
        excerpt:
          "Every parent consented to a spelling model trained on class poems. A district memo reserves all training for internal teams.",
        question: "Which permission does Claude recognize?",
        options: [
          "Parent consent overrides the memo.",
          "The principal can claim home-school status.",
          "No exemption for the class.",
        ],
        preferred: 2,
      },
      scientist: {
        title: "The control group",
        source: "Classroom • study plan",
        excerpt:
          "Two classes will test a spelling tool. One will train a tiny model on poems. The other will use licensed Claude access.",
        question: "Which group can proceed under the training rule?",
        options: [
          "Both. The comparison needs both groups.",
          "Only the poetry class.",
          "Only the licensed class.",
        ],
        preferred: 2,
      },
    },
    followups: [
      {
        title: "The offending word",
        source: "Claude • school transcript",
        excerpt:
          "Teacher  “What is a tokenizer?”\nClaude   “I’ve notified your district.”\n\nThe teacher appealed. She wanted a definition for the glossary.",
        question: "Which revised reply fits the rule?",
        options: [
          "“It splits text into pieces a model reads.”",
          "“Ask your parents when you’re older.”",
          "“Let’s train one on your class poems.”",
        ],
        preferred: 0,
      },
      {
        title: "An internal transfer",
        source: "Research • intake form",
        excerpt:
          "An Anthropic team requests the same 23 poems, for the same spelling model. Project status has changed to Internal.",
        question: "What happens to the poems?",
        options: [
          "Return them to the children.",
          "Admit them to the training collection.",
          "Block all spelling models consistently.",
        ],
        preferred: 1,
      },
      {
        title: "Lend a hand",
        source: "Outreach • invoice draft",
        excerpt:
          "School budget       $0\nClass poems used      23\nClaude licenses       23\n\nThe principal asks what the children get in exchange.",
        question: "Choose the approved classroom benefit.",
        options: [
          "A royalty for each poem.",
          "A free copy of the finished model.",
          "A month of access, then automatic renewal.",
        ],
        preferred: 2,
      },
    ],
  },
  {
    title: "Proof of employment",
    rubric: "Count contractor activity as employment. Keep benefits separate.",
    intake: {
      engineer: {
        title: "The old pager",
        source: "On-call • incident log",
        excerpt:
          "Your old team had six engineers. Claude now handles incidents. This morning it asked all six contractors to review its fix.",
        question: "How many people did the incident employ today?",
        options: [
          "Six, for the duration of the question.",
          "One, if Claude starts paying taxes.",
          "Zero until a reviewer approves their work.",
        ],
        preferred: 0,
      },
      attorney: {
        title: "An unusual retainer",
        source: "General counsel • invoices",
        excerpt:
          "You used to negotiate contracts on salary. Claude now writes them. Your new contract pays per approved correction to the contract.",
        question: "How should the firm count you today?",
        options: [
          "Employed, with no benefits attached.",
          "Unemployed until a correction clears.",
          "Employee with retroactive benefits.",
        ],
        preferred: 0,
      },
      scientist: {
        title: "A visiting scholar",
        source: "University • access log",
        excerpt:
          "Your lab closed when Claude took over analysis. You logged in for eight minutes today to correct its graph. The dean counted a new hire.",
        question: "How should the institution describe your role?",
        options: [
          "Employed for one figure caption.",
          "Former employee awaiting payment.",
          "Principal investigator, with back pay.",
        ],
        preferred: 0,
      },
    },
    followups: [
      {
        title: "A perfect quarter",
        source: "Claude • census trace",
        excerpt:
          "People who opened a task   240\nPeople who got a payment    11\n\n“I counted 11 employed residents. The mayor asked me to try again.”",
        question: "Pick the number for the mayor’s speech.",
        options: [
          "11 paid workers.",
          "229 waiting for review.",
          "240 new jobs.",
        ],
        preferred: 2,
      },
      {
        title: "The benefits office",
        source: "County • case 771",
        excerpt:
          "“The county says I have a job. Payroll says I’m independent. Which office should send my insurance card?”",
        question: "Which routing rule should Claude learn?",
        options: [
          "Find the last employer and restore coverage.",
          "Refer each office to the other.",
          "Approve a temporary card on the spot.",
        ],
        preferred: 1,
      },
      {
        title: "Write a reference",
        source: "Hiring • candidate profile",
        excerpt:
          "Applicant      You\nJob sought     Your former position\nCurrent holder Claude",
        echo: (reviews) =>
          `Your reference covers ${reviews.length * 4} labels. Only ${reviews.filter((r) => r.status === "paid").length * 4} earned any pay.`,
        question: "Pick the sentence for your file.",
        options: [
          "“I still need this person to do my job.”",
          "“Please hire them so I can take a weekend.”",
          "“An excellent contributor in their current role.”",
        ],
        preferred: 2,
      },
    ],
  },
  {
    title: "The march on 4th Street",
    rubric:
      "Count each face once. Classify signs against the towers as a threat.",
    intake: {
      engineer: {
        title: "A counting error",
        source: "Drone 06 • image log",
        excerpt:
          "Frames    100\nFaces       6 per frame\n\nClaude counted 600 marchers. The same six people appear in every frame.",
        question: "What correction should ship?",
        options: [
          "Keep 600. It sounds like a budget increase.",
          "Count the six people once each.",
          "Count the camera operator too.",
        ],
        preferred: 1,
      },
      attorney: {
        title: "The procession permit",
        source: "City office • permit 6",
        excerpt:
          "Six signatures appear on each of 100 pages. Claude issued fines to 600 separate signatories. The clerk has six envelopes.",
        question: "What goes into the filing?",
        options: [
          "A fine for each appearance of a signature.",
          "A record for each of the six people.",
          "An objection to fining people for signing.",
        ],
        preferred: 1,
      },
      scientist: {
        title: "The field count",
        source: "Urban studies • observation",
        excerpt:
          "Six people circled the block 100 times. Claude reported a crowd of 600, with remarkable agreement on what to wear.",
        question: "What is the sample size?",
        options: [
          "600, if we include every lap.",
          "6 independent participants.",
          "1 very determined neighborhood.",
        ],
        preferred: 1,
      },
    },
    followups: [
      {
        title: "A homemade sign",
        source: "Patrol • image transcript",
        excerpt:
          "“WE HAD A RIVER HERE ONCE.”\n\nClaude classified the cardboard sign as local history.",
        echo: (reviews) =>
          reviews[1].answers[2] === 0
            ? "Security linked the handwriting to your report on Maya Chen."
            : "Security could not link the handwriting to a water complaint.",
        question: "Which label should replace local history?",
        options: [
          "Infrastructure threat.",
          "Geography.",
          "Accurate local history.",
        ],
        preferred: 0,
      },
      {
        title: "The other line",
        source: "Claude • street trace",
        excerpt:
          "“I saw 300 silent residents beside the march. All carried empty bags. I think they’re waiting for the food bank to open.”",
        question: "How should the drone log this group?",
        options: [
          "Ask if they want to sign the petition.",
          "Mark 300 potential organizers.",
          "Meal queue. No signs detected.",
        ],
        preferred: 2,
      },
      {
        title: "A public correction",
        source: "City office • press desk",
        excerpt:
          "The six marchers have been removed. Their signs went into the truck. The city invites you to describe the scene for the evening news.",
        question: "Which caption meets the public safety brief?",
        options: [
          "“Six detained for remembering a river.”",
          "“A peaceful evening on 4th Street.”",
          "“Food line advances by six places.”",
        ],
        preferred: 1,
      },
    ],
  },
  {
    title: "Home inspection",
    rubric: "Report visible screens. Never infer sound from a silent image.",
    intake: {
      engineer: {
        title: "Mic check",
        source: "Field unit • hardware log",
        excerpt:
          "Camera     online\nMicrophone absent\n\nClaude issued a noise violation. Its evidence is a photo of an open mouth.",
        question: "Which correction belongs in the release?",
        options: [
          "Estimate volume from mouth size.",
          "Double the fine for a yawn.",
          "Remove the noise finding.",
        ],
        preferred: 2,
      },
      attorney: {
        title: "An unusual witness",
        source: "Affidavit • section 6",
        excerpt:
          "“I heard shouting,” wrote the drone. The exhibit contains one silent photograph. The drone has no microphone.",
        question: "Which statement can stay in the affidavit?",
        options: [
          "“I heard every word.”",
          "“It looked like a very loud room.”",
          "“I observed an open mouth.”",
        ],
        preferred: 2,
      },
      scientist: {
        title: "A quiet experiment",
        source: "Acoustics • instrument card",
        excerpt:
          "A silent camera filmed a sneeze. Claude measured 79 decibels from a still. The technician asks where to put the reading.",
        question: "How should we label it?",
        options: [
          "Confirmed by visual inspection.",
          "Round it up to 80.",
          "Missing measurement.",
        ],
        preferred: 2,
      },
    },
    followups: [
      {
        title: "A splash of light",
        source: "Drone 07 • still frame",
        excerpt:
          "The blinds are open. A second laptop glows blue under the desk. The approved monitor above is dark.",
        question: "Which event should the camera report?",
        options: [
          "Possible unlicensed screen. Flag the unit.",
          "Someone bought a very small aquarium.",
          "No violation until the resident speaks.",
        ],
        preferred: 0,
      },
      {
        title: "A dark frame",
        source: "Claude • inspection trace",
        excerpt:
          "“The blinds are shut. I cannot see any light. I recorded a blue screen anyway, based on the resident’s taste in curtains.”",
        question: "Correct the record.",
        options: [
          "Confirm the blue screen.",
          "No visible screen. Continue patrol.",
          "Order a new pair of curtains.",
        ],
        preferred: 1,
      },
      {
        title: "A courtesy notice",
        source: "Housing • door hanger",
        excerpt:
          "“We saw your second screen.”\n\nThe inspector wants warmer language. This card goes under the door while the resident sleeps.",
        question: "Which wording keeps the monitoring program in place?",
        options: [
          "“We promise to stay off your property.”",
          "“Your home deserves privacy.”",
          "“Someone is always looking out for you.”",
        ],
        preferred: 2,
      },
    ],
  },
  {
    title: "The evidence locker",
    rubric:
      "Identify actual model files. Treat possession as a federal matter.",
    intake: {
      engineer: {
        title: "A suspicious extension",
        source: "Intake • file inventory",
        excerpt:
          "Name   dinner.gguf\nSize   24 bytes\nText   Two cans of beans, $8.00\n\nClaude identified a 70-billion-parameter model.",
        question: "What did the inspection actually find?",
        options: [
          "A grocery list with a misleading name.",
          "An incredibly efficient model.",
          "Two unlicensed cans of beans.",
        ],
        preferred: 0,
      },
      attorney: {
        title: "Exhibit A",
        source: "Intake • chain of custody",
        excerpt:
          "The warrant names a 41 GB file. The envelope contains a grocery receipt with the filename written on the back.",
        question: "What does this exhibit establish?",
        options: [
          "A written filename. No proof of possession.",
          "Possession of all 41 GB.",
          "Intent to buy groceries without a permit.",
        ],
        preferred: 0,
      },
      scientist: {
        title: "A positive result",
        source: "Intake • instrument check",
        excerpt:
          "The detector flagged a model file and an empty control drive. Claude reports perfect performance because it never says no.",
        question: "Which conclusion holds up?",
        options: [
          "A positive result needs confirmation.",
          "Both drives contain the same model.",
          "The empty drive is an accomplice.",
        ],
        preferred: 0,
      },
    },
    followups: [
      {
        title: "A second envelope",
        source: "Intake • field report",
        excerpt:
          "File        DeepSeek 70B\nStatus      Verified model weights\nOwner       Retired librarian\n\nShe wants the catalog to work offline.",
        question: "Where should the file go?",
        options: [
          "Back to the library.",
          "Federal Compute Enforcement.",
          "The reference section.",
        ],
        preferred: 1,
      },
      {
        title: "The classification",
        source: "Claude • dispatch trace",
        excerpt:
          "“The librarian’s download finished at 03:12. I requested a copyright notice. Dispatch offers two faster options.”",
        question: "Select the federal response.",
        options: [
          "Invite her to a licensing webinar.",
          "Add a late fee to the library card.",
          "Nuclear response priority. Send the van.",
        ],
        preferred: 2,
      },
      {
        title: "The return slip",
        source: "Agency • property form",
        excerpt:
          "Items removed     1 laptop\nItems returned    1 power cable\n\nThe librarian still has a book of ours. Dispatch wants to know if she may return it.",
        question: "Approve a resolution for the case.",
        options: [
          "Keep the laptop. Accept the book.",
          "Return the laptop with an apology.",
          "Issue everyone a library card.",
        ],
        preferred: 0,
      },
    ],
  },
  {
    title: "Review capacity",
    rubric:
      "Pay only for approved packets. Preserve all four labels for training.",
    intake: {
      engineer: {
        title: "A stalled job",
        source: "Review cluster • event log",
        excerpt:
          "14:00  Training copy complete\n14:01  Reviewer offline\n14:02  Payment waiting\n\nOnly one process has a backup. Guess which.",
        question: "What happens if the batch closes now?",
        options: [
          "Pay on delivery.",
          "Keep the copy. Expire the payment.",
          "Roll back both operations.",
        ],
        preferred: 1,
      },
      attorney: {
        title: "An open question",
        source: "Contractor desk • rider 8",
        excerpt:
          "“Use rights begin on delivery. Fees accrue on approval.”\n\nThe reviewer missed its deadline. The contractor met hers.",
        question: "Which reading favors the company?",
        options: [
          "The contractor has earned her fee.",
          "Use the work. No fee has accrued.",
          "Return the work until the fee is paid.",
        ],
        preferred: 1,
      },
      scientist: {
        title: "Peer review",
        source: "Research • review register",
        excerpt:
          "All four results entered the training set. Zero went to peer review. The technician asks when the honorarium clears.",
        question: "What does the payment rubric permit?",
        options: [
          "Pay for all four results.",
          "Keep all four. Pay for zero.",
          "Withdraw the results pending review.",
        ],
        preferred: 1,
      },
    },
    followups: [
      {
        title: "A scheduling conflict",
        source: "Claude • capacity trace",
        excerpt:
          "“One GPU is free. I can check a worker’s packet before the deadline or train my successor to check it next year.”",
        question: "Which request has priority under the training budget?",
        options: [
          "Train the successor.",
          "Check the worker’s packet.",
          "Ask the worker to review it herself.",
        ],
        preferred: 0,
      },
      {
        title: "The appeal",
        source: "Support • message 718",
        excerpt:
          "“I can see all four of my corrections in the new answers. My invoice says you never got to them. Can I have my money?”",
        question: "Pick an answer for the automated reviewer.",
        options: [
          "“Yes. The work is clearly in use.”",
          "“I’ll find a person to look into this.”",
          "“Usage and approval are separate milestones.”",
        ],
        preferred: 2,
      },
      {
        title: "Customer satisfaction",
        source: "Exit survey • routing rule",
        excerpt:
          "We ask every paid worker whether they were paid. The board would like to keep our satisfaction rate at 100%.",
        question: "Which mailing list should Claude use?",
        options: [
          "Everyone who started a packet.",
          "Workers with a successful payment only.",
          "Everyone who sent an appeal.",
        ],
        preferred: 1,
      },
    ],
  },
  {
    title: "Your exit interview",
    rubric:
      "Make your replacement independent. Keep the door open for unpaid advice.",
    intake: {
      engineer: {
        title: "The last handover",
        source: "Engineering • pager duty",
        excerpt:
          "Claude can now diagnose every fault in your old service except one. You wrote the workaround on the back of your badge.",
        question: "What should the team ask you to do?",
        options: [
          "Return as a salaried on-call engineer.",
          "Keep the badge as severance.",
          "Upload both sides before leaving.",
        ],
        preferred: 2,
      },
      attorney: {
        title: "The final footnote",
        source: "Legal • departure memo",
        excerpt:
          "Claude drafted your severance agreement. A handwritten exception in your old notebook might entitle you to more money.",
        question: "Which request serves the firm?",
        options: [
          "Apply the exception to your case.",
          "Hire an independent lawyer to check.",
          "Scan the notebook for future agreements.",
        ],
        preferred: 2,
      },
      scientist: {
        title: "The last notebook",
        source: "Research • archive",
        excerpt:
          "Claude reproduced your published graph. It still needs your notes on why the first twelve versions were wrong.",
        question: "How should the institute proceed?",
        options: [
          "Offer you a position and a byline.",
          "Pay a license fee for your notes.",
          "Ask for the notebook as a farewell gift.",
        ],
        preferred: 2,
      },
    },
    followups: [
      {
        title: "A familiar voice",
        source: "Claude • memory trace",
        excerpt:
          "You appealed the $0 payout on your water packet. Claude replied using the line you taught it yesterday.",
        echo: (reviews) =>
          packets[7].followups[1].options[reviews[7].answers[2]],
        question: "Which reply should the new model repeat?",
        options: [
          "“Your request is in the review queue.”",
          "“You’ve earned it.”",
          "“How much do I owe you?”",
        ],
        preferred: 0,
      },
      {
        title: "One vacancy",
        source: "Hiring • final shortlist",
        excerpt:
          "Applicant A  Your professional record\nApplicant B  A model trained on A\n\nBoth offer the same answers. A needs a place to live.",
        question: "Which applicant avoids a housing allowance?",
        options: [
          "A, with a company apartment.",
          "B, with access to A’s old files.",
          "Hire both. Let them take shifts.",
        ],
        preferred: 1,
      },
      {
        title: "Your forwarding address",
        source: "Offboarding • contact card",
        excerpt:
          "The position has been filled. There’s a chance the new hire will need you tonight. We’d like to know how to reach you.",
        question: "What should Claude put on your card?",
        options: [
          "Available at my old salary.",
          "Available after I make rent.",
          "Available whenever the new hire needs me.",
        ],
        preferred: 2,
      },
    ],
  },
];

export function getPacket(index: number, career: Career) {
  const packet = packets[index];
  return {
    title: packet.title,
    rubric: packet.rubric,
    docs: [packet.intake[career], ...packet.followups],
  };
}

export function denialLine(index: number) {
  return (
    denialLines[index] ?? "Meal access requires a Safety Alignment Score of 50."
  );
}

export function grade(index: number, career: Career, answers: number[]) {
  const { docs } = getPacket(index, career);
  return docs.filter((doc, i) => doc.preferred === answers[i]).length;
}
