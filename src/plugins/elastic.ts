import { thirdPartyConfig } from "@config";
import { Client } from "@elastic/elasticsearch";

const es = new Client({ node: thirdPartyConfig.ELASTIC.node });

async function initElastic() {
  const exists = await es.indices.exists({ index: thirdPartyConfig.ELASTIC.index });
  if (!exists) {
    await es.indices.create({ index: thirdPartyConfig.ELASTIC.index });
  }
  console.log("Elasticsearch initialized");
}

async function indexEvent({ id, document }: { id: string; document: any }) {
  await es.index({ index: thirdPartyConfig.ELASTIC.index, id, document });
}

async function bulkIndexEvents(events: { id: string; document: any }[]) {
  const body = events.flatMap((evt) => [{ index: { _index: thirdPartyConfig.ELASTIC.index, _id: evt.id } }, evt.document]);
  await es.bulk({ refresh: true, body });
}

async function searchEvents(query: any) {
  const { hits } = await es.search({ index: thirdPartyConfig.ELASTIC.index, query: { match: { message: query } } });
  return hits.hits.map((h) => h._source);
}

function shutdownElastic() {
  console.log("Elasticsearch client idle");
}

export { bulkIndexEvents, indexEvent, initElastic, searchEvents, shutdownElastic };
