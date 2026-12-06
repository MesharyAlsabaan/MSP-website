import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Replies sent from the admin inbox (modules/contact). Creates one new table,
 * linked to contact_messages so deleting a message deletes its replies, and
 * touches nothing else; `down` drops exactly that table. Generated from the
 * entity, so DB_SYNCHRONIZE finds nothing left to change.
 */
export class ContactReplies1796559512060 implements MigrationInterface {
    name = 'ContactReplies1796559512060';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "contact_replies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "message_id" uuid NOT NULL, "to_email" character varying NOT NULL, "from_email" character varying NOT NULL, "subject" character varying NOT NULL, "body" text NOT NULL, "sent_by" character varying NOT NULL DEFAULT '', "smtp_message_id" character varying NOT NULL DEFAULT '', "saved_to_sent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b58d521da2be0a27c801bdc17b0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_63a5e43d106b93f35827c7ce80" ON "contact_replies" ("message_id") `);
        await queryRunner.query(`ALTER TABLE "contact_replies" ADD CONSTRAINT "FK_63a5e43d106b93f35827c7ce808" FOREIGN KEY ("message_id") REFERENCES "contact_messages"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "contact_replies" DROP CONSTRAINT "FK_63a5e43d106b93f35827c7ce808"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_63a5e43d106b93f35827c7ce80"`);
        await queryRunner.query(`DROP TABLE "contact_replies"`);
    }
}
