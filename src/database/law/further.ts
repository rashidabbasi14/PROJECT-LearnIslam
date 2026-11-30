import type { FurtherGuidance, TopicId } from "./topics";

const collections = {
  bukhari: "Sahih al-Bukhari",
  muslim: "Sahih Muslim",
} as const;

function hadith(collection: keyof typeof collections, number: string, title: string, summary: string): FurtherGuidance {
  return {
    source: "hadith",
    title,
    summary,
    reference: `${collections[collection]} ${number}`,
    url: `https://sunnah.com/${collection}:${number}`,
  };
}

function ibnKathir(verse: string, title: string, summary: string): FurtherGuidance {
  return {
    source: "tafsir",
    title,
    summary,
    reference: `Ibn Kathir, commentary on ${verse}`,
    url: `https://quran.com/${verse}/tafsirs/en-tafisr-ibn-kathir`,
  };
}

export const furtherGuidance: Record<TopicId, readonly FurtherGuidance[]> = {
  faith: [
    hadith("bukhari", "1", "Pay attention to your intentions", "The Prophet taught that actions are judged by intentions and that each person receives according to what they intended."),
    hadith("bukhari", "8", "Learn the five pillars", "The Prophet describes five foundations of Islam: the testimony of faith, prayer, zakat, pilgrimage, and fasting in Ramadan."),
    hadith("bukhari", "6114", "Show strength through self-control", "The Prophet described real strength as the ability to control oneself when angry."),
  ],
  worship: [
    hadith("bukhari", "631", "Learn prayer by following the Prophet’s example", "The Prophet asked those who had stayed with him to teach their people and pray as they had seen him pray."),
    hadith("muslim", "223", "Value purification", "The Prophet links purification with faith and describes the value of prayer, charity, and patience."),
  ],
  fasting: [
    hadith("bukhari", "1903", "Guard your speech while fasting", "The Prophet warned that giving up food and drink while continuing to speak falsely or act on falsehood defeats the purpose of fasting."),
    hadith("muslim", "1349a", "Approach pilgrimage with care for your conduct", "The Prophet describes forgiveness for a pilgrim who avoids sexual impropriety and sinful conduct during Hajj."),
  ],
  family: [
    hadith("bukhari", "5971", "Give parents good companionship", "Asked who most deserved a person’s good companionship, the Prophet named the mother three times and then the father."),
    hadith("bukhari", "5984", "Keep in touch with relatives", "The Prophet encouraged maintaining ties with relatives, linking it to blessing in provision and lifespan."),
  ],
  marriage: [
    hadith("bukhari", "5136", "Seek a woman’s consent to marriage", "The Prophet prohibited marrying a previously married woman without consulting her and a virgin without obtaining her permission."),
    hadith("bukhari", "676", "Share in work at home", "Aisha reported that the Prophet used to help his family at home and went out for prayer when its time came."),
  ],
  children: [
    hadith("bukhari", "2587", "Be fair when giving gifts to children", "When asked to witness a gift to one child, the Prophet asked whether all the children had received the same and called for fairness among them."),
    hadith("bukhari", "5997", "Show affection to children", "The Prophet kissed his grandson and answered a man who said he never kissed his children by teaching the importance of showing mercy."),
    hadith("bukhari", "6005", "Care for an orphan", "The Prophet illustrated the closeness in Paradise of a person who takes responsibility for an orphan’s care."),
  ],
  neighbors: [
    hadith("bukhari", "6014", "Take neighbours’ rights seriously", "The Prophet said that Jibril kept urging him to treat neighbours well, so often that he thought neighbours might be assigned a share of inheritance."),
    hadith("bukhari", "6018", "Honour neighbours and guests", "The Prophet linked faith with avoiding harm to neighbours, welcoming guests, and speaking well or remaining silent."),
    hadith("muslim", "2625a", "Share food with neighbours", "The Prophet advised Abu Dharr to add water when making broth and share it with his neighbours."),
    ibnKathir("4:36", "Read the explanations of near and distant neighbours", "Ibn Kathir records early explanations that understand the distinction in terms of kinship or community, and cites hadith urging kindness to neighbours."),
  ],
  speech: [
    hadith("muslim", "2589", "Understand what counts as backbiting", "The Prophet described backbiting as saying something about another person that they would dislike, even if it is true. If it is false, it is slander."),
    hadith("bukhari", "6094", "Make truthfulness a habit", "The Prophet connects truthfulness with righteous conduct and warns that repeated falsehood leads a person toward wrongdoing."),
    hadith("muslim", "2153a", "Respect unanswered requests for entry", "The Prophet taught that a person who asks permission to enter three times without receiving permission should leave."),
    ibnKathir("49:12", "Read suspicion, spying, and backbiting together", "Ibn Kathir explains these three harms together and cites prophetic reports that clarify the meaning of backbiting."),
  ],
  food: [
    hadith("bukhari", "5376", "Practice good table manners", "The Prophet taught a child to mention Allah’s name, eat with the right hand, and eat from what was nearest to him."),
    hadith("muslim", "1955a", "Treat animals with care", "The Prophet called for good conduct in all things and for reducing animal suffering when slaughtering for food."),
    hadith("bukhari", "3321", "Show mercy to animals", "The Prophet told of a woman forgiven after giving water to a thirsty dog."),
  ],
  charity: [
    hadith("muslim", "1009", "Give through everyday acts of care", "The Prophet counted acts such as helping someone, speaking kindly, and removing harm from a pathway as charity."),
    hadith("bukhari", "1417", "Give even if you have very little", "The Prophet urged people to give what they could, using half a date as an example of a gift that matters."),
    hadith("muslim", "2588", "Give generously, forgive, and be humble", "The Prophet teaches that charity does not diminish wealth, pardon increases honour, and Allah raises those who are humble for His sake."),
  ],
  trade: [
    hadith("bukhari", "2079", "Disclose defects when trading", "The Prophet connected blessing in a sale with both parties speaking truthfully and disclosing relevant facts."),
    hadith("bukhari", "2072", "Value what you earn by your work", "The Prophet praised eating from one’s own labour and gave Dawud as an example."),
    hadith("muslim", "102", "Do not deceive customers", "On finding damp grain hidden underneath dry grain, the Prophet told the seller to expose it so buyers could see and warned against deception."),
    ibnKathir("2:282", "Read the context for documenting debts", "Ibn Kathir discusses how documentation preserves the agreed terms and helps establish reliable testimony about what is owed."),
  ],
  inheritance: [
    hadith("bukhari", "2742", "Consider the effect of a bequest on heirs", "In his conversation with Sa’d about a charitable bequest, the Prophet allowed one third, described that as substantial, and urged him to consider the needs of his heirs."),
    hadith("bukhari", "6732", "Account for prescribed shares first", "The Prophet directs that the prescribed inheritance shares be distributed before considering the remainder."),
  ],
  justice: [
    hadith("bukhari", "2654", "Take false testimony seriously", "The Prophet repeatedly warned against false statements and false testimony, counting them among the gravest sins."),
    hadith("bukhari", "2680", "Do not take what a judgment mistakenly awards you", "The Prophet warned that someone might present a more persuasive case and receive a favourable judgment without having a rightful claim."),
  ],
  peace: [
    hadith("bukhari", "2692", "Help people reconcile", "The Prophet commended someone who conveys good words between people in order to restore peace between them."),
    hadith("bukhari", "3166", "Protect people under covenant", "The Prophet issued a grave warning against killing a person who is protected under a covenant."),
  ],
};
