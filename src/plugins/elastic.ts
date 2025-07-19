import { thirdPartyConfig } from "@config";
import { Client } from "@elastic/elasticsearch";

const es = new Client({
  node: thirdPartyConfig.ELASTIC.node,
  headers: {
    Accept: "application/vnd.elasticsearch+json; compatible-with=8",
    "Content-Type": "application/vnd.elasticsearch+json; compatible-with=8",
  },
});

async function ensureIndex() {
  const exists = await es.indices.exists({ index: thirdPartyConfig.ELASTIC.index });
  if (!exists) {
    await es.indices.create({ index: thirdPartyConfig.ELASTIC.index });
  }
}

async function indexEvent({ id, document }: { id: string; document: any }) {
  await es.index({
    index: thirdPartyConfig.ELASTIC.index,
    id,
    document,
  });
}

async function searchEvents(query: any) {
  const { hits } = await es.search({
    index: thirdPartyConfig.ELASTIC.index,
    query: { match: { message: query } },
  });
  return hits.hits.map((h) => h._source);
}

export { ensureIndex, indexEvent, searchEvents };
